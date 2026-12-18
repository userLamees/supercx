"""SuperCX API: chat, memberships, and support cases."""
import asyncio
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from typing import Literal, Optional

from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException, Query, Request, Response, status
from html import escape

from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlmodel import Session, func, select

from app import audit, cases, config, digest, followup, followups, lifecycle, sheets, suggest, mailer, notify, otp, overview, speech, staff as staff_accounts
from app.agent import run_agent
from app.cases import case_reference
from app.config import (ALERT_COMPLAINTS_PER_WEEK, HIGH_FREQUENCY_THRESHOLD,
                        REPLY_BUSINESS_DAYS, SUPPORT_TOKEN)
from app.db import (CaseMessage, StaffSession, StaffUser, ChatEvent, FaqItem as FaqItemRow, SupportCase, UnansweredQuestion, engine, get_session,
                    init_db)
from app.export import LABELS, csv_response, local_time
from app.knowledge import refresh_index
from app.faq import (add_approved, admin_items, approved_count, category_ids, get_faq, question_text,
                     seed_faq, write_item)
from app.memberships import data_origin, get_tier, get_tiers
from app.redact import normalize_key, redact
from app.schemas import (StaffCreate, StaffLogin, StaffLoginOut, StaffOut, StaffPasswordChange,
                         StaffPasswordReset, StaffUpdate)
from app.schemas import (TrackSuggestion, TrackSuggestions)
from app.schemas import (Alert, AuditOut, CaseMessageOut, CaseSyncOut, DigestRun, DigestState, NotificationOut, CaseCategory, CaseStatus, ChatAction, ChatRequest,
                         ChatResponse, FaqCategory, FaqCreate, FaqItemAdmin, FaqItemWrite,
                         MembershipStatus, Overview, SpeechRequest, SupportCaseCreate, SupportCaseOut, SupportCaseReply,
                         SupportCaseUpdate, Tier, TrackFollowUp, TrackMessage, TrackRate, TrackRequest, TrackResponse, UnansweredOut,
                         UnansweredStats, VerifyCheck, VerifySend)
from app.chatlog import record_chat_event, record_unanswered
from app.integrations import case_sync
from app.integrations.members import RegistryUnavailable
from app.verify import lookup, normalize_code, normalize_email, valid_code


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    staff_accounts.ensure_first_admin()
    with Session(engine) as session:
        seed_faq(session)  # first start only: loads data/faq.json into the DB
    refresh_index()  # agent's search index follows the FAQ table
    digest_task = asyncio.create_task(digest.loop())  # daily overdue email to the team
    from app.preflight import problems
    for problem in problems():  # shows in Replit's console; details: python -m app.preflight
        logging.getLogger("supercx").warning("Go-live check: %s", problem)
    yield
    digest_task.cancel()


app = FastAPI(title="SuperCX", version="0.1.0", lifespan=lifespan)


@app.middleware("http")
async def revalidate_pages(request, call_next):
    """Pages and static assets revalidate on each load so UI updates show up immediately."""
    response = await call_next(request)
    if not request.url.path.startswith("/api/"):
        response.headers.setdefault("Cache-Control", "no-cache")
    return response


def require_support_token(who: staff_accounts.Staff = Depends(staff_accounts.current)) -> None:
    """Server-side check for every staff endpoint: a signed-in staff account (or the shared
    SUPPORT_TOKEN, as an admin key). An account with a temporary password must change it first."""
    if who.must_change_password:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "password_change_required")


def require_admin(who: staff_accounts.Staff = Depends(staff_accounts.admin)) -> staff_accounts.Staff:
    if who.must_change_password:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "password_change_required")
    return who


# ---------- Staff accounts ----------
def staff_out(u) -> StaffOut:
    if isinstance(u, staff_accounts.Staff):
        return StaffOut(id=u.id, email=u.email, name=u.name or "", role=u.role, via=u.via,
                        must_change_password=u.must_change_password)
    return StaffOut(id=u.id, email=u.email, name=u.name, role=u.role, active=u.active,
                    must_change_password=u.must_change_password, created_at=_iso(u.created_at),
                    last_login_at=_iso(u.last_login_at), demo=bool(u.demo))


_hops_logged = False


def _client_ip(request: Request) -> str:
    """The visitor's address for attempt limits. Behind proxies, the entry TRUSTED_PROXY_HOPS from the
    right of X-Forwarded-For (each proxy appends the address it saw, so a visitor can only add on the
    left). With 0, the address uvicorn chose (--proxy-headers)."""
    global _hops_logged
    # Every X-Forwarded-For line, in order: a proxy may add its own line instead of appending to the
    # visitor's, and reading only the first line would then trust what the visitor wrote.
    forwarded = [p.strip() for line in request.headers.getlist("x-forwarded-for") for p in line.split(",") if p.strip()]
    if not _hops_logged and forwarded:
        # The count only, never the addresses: with no X-Forwarded-For sent by the browser, this is
        # the number of proxies, i.e. the value for TRUSTED_PROXY_HOPS.
        _hops_logged = True
        logging.getLogger("uvicorn.error").info("X-Forwarded-For has %d entr%s (TRUSTED_PROXY_HOPS=%d)",
                                         len(forwarded), "y" if len(forwarded) == 1 else "ies",
                                         config.TRUSTED_PROXY_HOPS)
    hops = config.TRUSTED_PROXY_HOPS
    if hops and forwarded:
        return forwarded[-hops] if len(forwarded) >= hops else forwarded[0]
    return request.client.host if request.client else "unknown"


@app.post("/api/staff/login", response_model=StaffLoginOut)
def staff_login(payload: StaffLogin, request: Request, session: Session = Depends(get_session)):
    """Email + password -> a session token. Wrong email and wrong password get the same answer."""
    email = staff_accounts.normalize_email(payload.email) or payload.email.strip().lower()
    ip = _client_ip(request)
    wait = staff_accounts.limiter.retry_after(ip, email)
    if wait:
        return JSONResponse({"detail": "too_many_attempts", "retry_after": wait}, status_code=429,
                            headers={"Retry-After": str(wait)})
    user = staff_accounts.authenticate(session, email, payload.password)
    if user is None:
        staff_accounts.limiter.fail(ip, email)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "invalid_credentials")
    staff_accounts.limiter.clear(email)
    token, expires = staff_accounts.start_session(session, user)
    actor = audit.Actor(user.name)
    actor.id = user.id
    audit.log(session, actor, "staff.login", "staff", user.id)
    session.commit()
    session.refresh(user)
    return StaffLoginOut(token=token, expires_at=_iso(expires), user=staff_out(user))


@app.post("/api/staff/logout", status_code=status.HTTP_204_NO_CONTENT)
def staff_logout(authorization: str = Header(default=""), session: Session = Depends(get_session)):
    token = staff_accounts._bearer(authorization)
    if token:
        staff_accounts.end_session(session, token)
        session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/api/staff/me", response_model=StaffOut)
def staff_me(who: staff_accounts.Staff = Depends(staff_accounts.current)) -> StaffOut:
    return staff_out(who)


@app.post("/api/staff/me/password", response_model=StaffOut)
def staff_change_password(payload: StaffPasswordChange, authorization: str = Header(default=""),
                          who: staff_accounts.Staff = Depends(staff_accounts.current),
                          session: Session = Depends(get_session)) -> StaffOut:
    """Own password. Other signed-in browsers of this account are signed out."""
    if who.id is None:
        raise HTTPException(status.HTTP_409_CONFLICT, "shared_token_has_no_password")
    user = session.get(StaffUser, who.id)
    if not staff_accounts.check_password(payload.current_password, user.password_hash):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "wrong_password")
    problem = staff_accounts.password_problem(payload.new_password)
    if problem or payload.new_password == payload.current_password:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, problem or "same_password")
    user.password_hash = staff_accounts.hash_password(payload.new_password)
    user.must_change_password = False
    session.add(user)
    keep = staff_accounts._token_hash(staff_accounts._bearer(authorization))
    for row in session.exec(select(StaffSession).where(StaffSession.user_id == user.id, StaffSession.revoked == False)):  # noqa: E712
        if row.token_hash != keep:
            row.revoked = True
            session.add(row)
    actor = audit.Actor(user.name)
    actor.id = user.id
    audit.log(session, actor, "staff.password", "staff", user.id)
    session.commit()
    session.refresh(user)
    return staff_out(user)


def _active_admins(session: Session) -> int:
    return len(session.exec(select(StaffUser).where(StaffUser.role == "admin", StaffUser.active == True)).all())  # noqa: E712


@app.get("/api/staff/users", response_model=list[StaffOut], dependencies=[Depends(require_admin)])
def staff_users(session: Session = Depends(get_session)) -> list[StaffOut]:
    rows = session.exec(select(StaffUser).order_by(StaffUser.created_at)).all()
    return [staff_out(u) for u in rows]


@app.post("/api/staff/users", response_model=StaffOut, status_code=status.HTTP_201_CREATED)
def staff_create(payload: StaffCreate, who: staff_accounts.Staff = Depends(require_admin),
                 actor: str = Depends(audit.staff_name), session: Session = Depends(get_session)) -> StaffOut:
    """New account with a temporary password; the person must change it at first sign-in."""
    email = staff_accounts.normalize_email(payload.email)
    if not email:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "invalid_email")
    if session.exec(select(StaffUser).where(StaffUser.email == email)).first() is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "email_taken")
    problem = staff_accounts.password_problem(payload.password)
    if problem:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, problem)
    user = StaffUser(email=email, name=payload.name, role=payload.role, must_change_password=True,
                     password_hash=staff_accounts.hash_password(payload.password))
    session.add(user)
    audit.log(session, actor, "staff.create", "staff", user.id, f"{payload.name} ({payload.role})")
    session.commit()
    session.refresh(user)
    return staff_out(user)


@app.patch("/api/staff/users/{user_id}", response_model=StaffOut)
def staff_update(user_id: str, payload: StaffUpdate, who: staff_accounts.Staff = Depends(require_admin),
                 actor: str = Depends(audit.staff_name), session: Session = Depends(get_session)) -> StaffOut:
    """Name, role, or active. The last active admin can't be removed or demoted, and nobody
    can deactivate their own account."""
    user = session.get(StaffUser, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Account not found")
    losing_admin = user.role == "admin" and user.active and (payload.role == "staff" or payload.active is False)
    if losing_admin and _active_admins(session) <= 1:
        raise HTTPException(status.HTTP_409_CONFLICT, "last_admin")
    if payload.active is False and user.id == who.id:
        raise HTTPException(status.HTTP_409_CONFLICT, "cannot_deactivate_self")
    changes = []
    for field in ("name", "role", "active"):
        value = getattr(payload, field)
        if value is not None and value != getattr(user, field):
            setattr(user, field, value)
            changes.append(f"{field}={value}")
    if payload.active is False:
        staff_accounts.end_all_sessions(session, user.id)
    session.add(user)
    if changes:
        audit.log(session, actor, "staff.update", "staff", user.id, f"{user.name}: {', '.join(changes)}")
    session.commit()
    session.refresh(user)
    return staff_out(user)


@app.post("/api/staff/users/{user_id}/password", response_model=StaffOut)
def staff_reset_password(user_id: str, payload: StaffPasswordReset, who: staff_accounts.Staff = Depends(require_admin),
                         actor: str = Depends(audit.staff_name), session: Session = Depends(get_session)) -> StaffOut:
    """Admin sets a temporary password; the person is signed out and must change it at sign-in."""
    user = session.get(StaffUser, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Account not found")
    problem = staff_accounts.password_problem(payload.password)
    if problem:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, problem)
    user.password_hash = staff_accounts.hash_password(payload.password)
    user.must_change_password = True
    staff_accounts.end_all_sessions(session, user.id)
    session.add(user)
    audit.log(session, actor, "staff.reset_password", "staff", user.id, user.name)
    session.commit()
    session.refresh(user)
    return staff_out(user)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "memberships_origin": data_origin()}


@app.get("/api/memberships", response_model=list[Tier])
def list_memberships() -> list[Tier]:
    return get_tiers()


def _now() -> datetime:
    return datetime.now(timezone.utc)


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest, session: Session = Depends(get_session)) -> ChatResponse:
    reply = run_agent(request.message, request.history)
    if reply.action == ChatAction.escalate and reply.category is None:
        # Questions with no answer feed the FAQ learning list; requests (complaints,
        # suggestions, services) are not knowledge gaps, so they are not logged there.
        record_unanswered(session, request.message)
    try:
        reply.chat_event_id = record_chat_event(session, reply)
    except Exception:  # noqa: BLE001 - the overview must never break the chat
        session.rollback()
    return reply


@app.post("/api/chat-events/{event_id}/register", status_code=status.HTTP_204_NO_CONTENT)
def chat_register_click(event_id: str, session: Session = Depends(get_session)) -> Response:
    """The visitor opened the registration page from a recommendation. Only flips a flag."""
    event = session.get(ChatEvent, event_id)
    if event is not None and event.action == ChatAction.recommend.value and not event.register_clicked:
        event.register_clicked = True
        session.add(event)
        session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Voice (speech-to-text and text-to-speech) ----------
@app.get("/api/speech")
def speech_status():
    """The UI shows the microphone and "Listen" buttons only when this is enabled."""
    return {"enabled": speech.enabled()}


@app.post("/api/speech/transcribe")
async def speech_transcribe(request: Request):
    """Body: the raw recording (audio/webm, audio/mp4...). Returns {"text": ...}.
    422 means the recording was silent or unclear, so the user is asked to try again."""
    if not speech.enabled():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Voice is not configured")
    audio = await request.body()
    if not audio:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "No audio")
    if len(audio) > speech.MAX_AUDIO_BYTES:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "Recording too long")
    content_type = request.headers.get("content-type", "audio/webm").split(";")[0]
    extension = {"audio/mp4": "mp4", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/ogg": "ogg"}.get(content_type, "webm")
    try:
        text = speech.transcribe_audio(audio, filename=f"recording.{extension}")
    except speech.UnclearAudio:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Unclear audio")
    except Exception:  # noqa: BLE001 - provider error
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Transcription failed")
    return {"text": text}


@app.post("/api/speech/synthesize")
def speech_synthesize(payload: SpeechRequest):
    """Returns the reply as MP3 audio."""
    if not speech.enabled():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Voice is not configured")
    try:
        audio = speech.synthesize_speech(payload.text, payload.lang)
    except Exception:  # noqa: BLE001
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Speech generation failed")
    return Response(content=audio, media_type="audio/mpeg")


@app.post("/api/support-cases", status_code=status.HTTP_201_CREATED)
def create_case(payload: SupportCaseCreate, request: Request, background: BackgroundTasks,
                session: Session = Depends(get_session)):
    if payload.tier_id and get_tier(payload.tier_id) is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Unknown tier_id")
    if not payload.client_ref:
        return _create_case(payload, request, background, session)
    # One request id at a time: a duplicate sent at the same moment waits, then gets the first one's case.
    fingerprint = payload.model_dump_json(exclude={"client_ref"})
    with cases.recent_creates.lock(payload.client_ref):
        earlier = cases.recent_creates.get(payload.client_ref)
        if earlier is not None:
            if earlier[0] != fingerprint:  # same id, different request: never answered with another case
                return JSONResponse({"detail": {"code": "client_ref_reused"}}, status_code=status.HTTP_409_CONFLICT)
            return earlier[1]  # the same request again (retry after a lost response): no second case
        created = _create_case(payload, request, background, session)
        if isinstance(created, dict):
            cases.recent_creates.put(payload.client_ref, fingerprint, created)
        return created


def _create_case(payload: SupportCaseCreate, request: Request, background: BackgroundTasks, session: Session):
    wait = cases.create_limit.hit(_client_ip(request))
    if wait:
        return JSONResponse({"detail": {"code": "rate_limited", "retry_after": wait}},
                            status_code=status.HTTP_429_TOO_MANY_REQUESTS, headers={"Retry-After": str(wait)})
    data = payload.model_dump(exclude={"anonymous", "chat_event_id", "client_ref"})
    data["category"] = payload.category.value
    data["contact"] = data["contact"] or ""  # anonymous: summary only, no reply channel
    data["question"] = redact(data["question"])  # phone numbers/emails only in `contact`, with consent
    if data["summary"]:
        data["summary"] = redact(data["summary"])
    code = cases.new_tracking_code()
    case = SupportCase(**data, tracking_hash=cases.hash_code(code))
    session.add(case)
    if payload.chat_event_id:  # "successful handoff" on the overview
        event = session.get(ChatEvent, payload.chat_event_id)
        if event is not None and event.action == ChatAction.escalate.value:
            event.case_created = True
            session.add(event)
    sync = case_sync.queue(session, case, "case.created")  # on to the association's system
    received = followup.on_created(session, case, str(request.base_url))  # "we received your request" email
    session.commit()
    if sync is not None:
        background.add_task(case_sync.deliver, sync.id)
    if received is not None:
        background.add_task(notify.deliver, received.id)
    # Visitors only get their own case number and tracking code, never other cases or member data.
    # The tracking code is returned this once; only its hash is stored.
    created = {"id": case.id, "status": case.status, "reference": case_reference(case.id),
               "tracking_code": code, "category": case.category, "created_at": _iso(case.created_at),
               "due_at": _iso(cases.due_at(case.created_at)), "reply_within_days": REPLY_BUSINESS_DAYS,
               "next_step": cases.next_step(case.category, bool(case.contact))}
    return created


def _iso(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).isoformat()


def message_out(m: CaseMessage, staff: bool) -> CaseMessageOut | TrackMessage:
    if not staff:
        return TrackMessage(author=m.author, text=m.text, created_at=_iso(m.created_at))
    return CaseMessageOut(author=m.author, text=m.text, created_at=_iso(m.created_at), staff_name=m.staff_name)


def case_out(case: SupportCase, msgs: Optional[list[CaseMessage]] = None) -> SupportCaseOut:
    msgs = msgs or []
    due_from = followups.due_from(case)
    return SupportCaseOut(
        id=case.id, reference=case_reference(case.id), created_at=_iso(case.created_at),
        updated_at=_iso(case.updated_at), question=case.question, language=case.language,
        contact=case.contact, tier_id=case.tier_id, summary=case.summary, status=case.status,
        category=case.category or "inquiry", reply=case.reply, replied_at=_iso(case.replied_at),
        replied_by=case.replied_by, due_at=_iso(cases.due_at(due_from)),
        overdue=cases.is_overdue(due_from, case.status), demo=bool(case.demo),
        rating=case.rating, rated_at=_iso(case.rated_at),
        first_replied_at=_iso(case.first_replied_at), closed_at=_iso(case.closed_at), closed_reason=case.closed_reason,
        messages=[message_out(m, staff=True) for m in msgs], follow_up_pending=followups.pending(case, msgs))


def track_out(case: SupportCase, session: Session) -> TrackResponse:
    msgs = followups.messages(session, case.id)
    return TrackResponse(reference=case_reference(case.id), category=case.category or "inquiry",
                         question=case.question,  # stored with phone numbers and emails removed
                         status=case.status, created_at=_iso(case.created_at),
                         updated_at=_iso(case.updated_at), replied_at=_iso(case.replied_at),
                         reply=case.reply, due_at=_iso(cases.due_at(followups.due_from(case))),
                         rating=case.rating, closed_at=_iso(case.closed_at), closed_reason=case.closed_reason,
                         messages=[message_out(m, staff=False) for m in msgs],
                         can_follow_up=followups.can_follow_up(case, msgs))


def tracked_case(payload: TrackRequest, request: Request, session: Session) -> SupportCase | JSONResponse:
    """The case for a case number + tracking code (or the key from a reply email's link).
    Unknown number and wrong code get the same 404;
    failed attempts are limited (per address and per case number)."""
    ip = _client_ip(request)
    prefix = cases.reference_prefix(payload.reference)
    wait = cases.limiter.retry_after(ip, prefix or payload.reference.lower())
    if wait:
        return JSONResponse({"detail": {"code": "too_many_attempts", "retry_after": wait}},
                            status_code=status.HTTP_429_TOO_MANY_REQUESTS, headers={"Retry-After": str(wait)})
    if prefix:
        for case in session.exec(select(SupportCase).where(SupportCase.id.startswith(prefix))):
            if case.tracking_hash and cases.check_code(payload.code, case.tracking_hash):
                return case
            # The button in a reply email: its key opens the case without the tracking code.
            if notify.opens_case(session, case, payload.code):
                return case
    cases.limiter.fail(ip, prefix or payload.reference.lower())
    raise HTTPException(status.HTTP_404_NOT_FOUND, {"code": "not_found"})


@app.post("/api/track", response_model=TrackResponse)
def track_case(payload: TrackRequest, request: Request, session: Session = Depends(get_session)):
    """Public: case number + tracking code -> status, dates, the team's reply and the conversation
    after it. Never the request text, the contact details or a staff member's name."""
    case = tracked_case(payload, request, session)
    if isinstance(case, JSONResponse):
        return case
    if lifecycle.auto_close(session):
        session.commit()
        session.refresh(case)
    return track_out(case, session)


def _follow_up_error(err: followups.FollowUpError) -> JSONResponse:
    return JSONResponse({"detail": {"code": err.code}}, status_code=status.HTTP_409_CONFLICT)


WAITING = (CaseStatus.new, CaseStatus.in_progress)  # with the team, no reply yet (or a follow-up)


@app.post("/api/track/suggestions", response_model=TrackSuggestions)
def track_suggestions(payload: TrackRequest, request: Request, session: Session = Depends(get_session)):
    """While a request waits for the team: approved answers close to its question (suggest.py).
    Empty once the team has replied or the request is closed."""
    case = tracked_case(payload, request, session)
    if isinstance(case, JSONResponse):
        return case
    if case.status not in WAITING:
        return TrackSuggestions()
    found = suggest.for_question(session, case.question, case.language)
    return TrackSuggestions(items=[TrackSuggestion(**vars(s)) for s in found])


@app.post("/api/track/resolve", response_model=TrackResponse)
def track_resolve(payload: TrackRequest, request: Request, background: BackgroundTasks,
                  session: Session = Depends(get_session)):
    """The visitor found their answer while waiting and closes the request ("self_service").
    A later follow-up reopens it, as with any closed request."""
    case = tracked_case(payload, request, session)
    if isinstance(case, JSONResponse):
        return case
    if case.status not in WAITING:
        return JSONResponse({"detail": {"code": "not_waiting"}}, status_code=status.HTTP_409_CONFLICT)
    lifecycle.close(case, "self_service", _now())
    session.add(case)
    sync = case_sync.queue(session, case, "case.status")  # closed by the visitor
    session.commit()
    if sync is not None:
        background.add_task(case_sync.deliver, sync.id)
    session.refresh(case)
    return track_out(case, session)


@app.post("/api/track/rate", response_model=TrackResponse)
def track_rate(payload: TrackRate, request: Request, session: Session = Depends(get_session)):
    """The visitor rates the latest reply (helpful / not helpful); they can change their mind."""
    case = tracked_case(payload, request, session)
    if isinstance(case, JSONResponse):
        return case
    try:
        followups.rate(session, case, payload.rating, _now())
    except followups.FollowUpError as err:
        return _follow_up_error(err)
    session.commit()
    session.refresh(case)
    return track_out(case, session)


@app.post("/api/track/follow-up", response_model=TrackResponse)
def track_follow_up(payload: TrackFollowUp, request: Request, background: BackgroundTasks,
                    session: Session = Depends(get_session)):
    """The visitor writes back on the same case after the team's reply. The case returns to "new"."""
    case = tracked_case(payload, request, session)
    if isinstance(case, JSONResponse):
        return case
    try:
        message = followups.add_follow_up(session, case, payload.text, _now())
    except followups.FollowUpError as err:
        return _follow_up_error(err)
    sync = case_sync.queue(session, case, "case.follow_up", follow_up=message.text)
    session.commit()
    if sync is not None:
        background.add_task(case_sync.deliver, sync.id)
    session.refresh(case)
    return track_out(case, session)


@app.get("/api/support-cases", response_model=list[SupportCaseOut],
         dependencies=[Depends(require_support_token)])
def list_cases(case_status: Optional[list[CaseStatus]] = Query(default=None), category: Optional[CaseCategory] = None,
               p: overview.Period = Depends(overview.period),
               session: Session = Depends(get_session)) -> list[SupportCaseOut]:
    if lifecycle.auto_close(session):
        session.commit()
    query = select(SupportCase).where(*p.where(SupportCase.created_at)).order_by(SupportCase.created_at.desc())
    if case_status:  # one or more (?case_status=new&case_status=in_progress)
        query = query.where(SupportCase.status.in_(case_status))
    if category:
        query = query.where(SupportCase.category == category.value)
    found = session.exec(query).all()
    by_case: dict[str, list[CaseMessage]] = {}
    if found:  # one query for every listed case's conversation
        for m in session.exec(select(CaseMessage).where(CaseMessage.case_id.in_([c.id for c in found]))
                              .order_by(CaseMessage.created_at)):
            by_case.setdefault(m.case_id, []).append(m)
    return [case_out(c, by_case.get(c.id)) for c in found]


@app.get("/api/support-cases/export.csv", dependencies=[Depends(require_support_token)])
def export_cases(lang: Literal["ar", "en"] = "ar", case_status: Optional[list[CaseStatus]] = Query(default=None),
                 category: Optional[CaseCategory] = None, p: overview.Period = Depends(overview.period),
                 actor: str = Depends(audit.staff_name),
                 session: Session = Depends(get_session)) -> Response:
    query = select(SupportCase).where(*p.where(SupportCase.created_at)).order_by(SupportCase.created_at.desc())
    if case_status:  # one or more (?case_status=new&case_status=in_progress)
        query = query.where(SupportCase.status.in_(case_status))
    if category:
        query = query.where(SupportCase.category == category.value)
    cases = session.exec(query).all()
    names = {t.id: getattr(t.name, lang) for t in get_tiers()}
    labels = LABELS[lang]
    rows = [[case_reference(c.id), local_time(c.created_at), labels.get(c.category or "inquiry", c.category),
             labels.get(c.status.value if hasattr(c.status, "value") else c.status, c.status),
             labels[f"lang_{c.language}"] if f"lang_{c.language}" in labels else c.language,
             c.question, c.summary, names.get(c.tier_id, ""), c.contact, c.reply or "",
             local_time(c.replied_at) if c.replied_at else "", c.replied_by or ""] for c in cases]
    audit.log(session, actor, "export.cases", summary=f"{len(rows)}")
    session.commit()
    return csv_response("cases", lang, rows)


@app.get("/api/support-cases/{case_id}", response_model=SupportCaseOut,
         dependencies=[Depends(require_support_token)])
def get_case(case_id: str, session: Session = Depends(get_session)) -> SupportCaseOut:
    case = session.get(SupportCase, case_id)
    if case is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    return case_out(case, followups.messages(session, case.id))


@app.post("/api/support-cases/{case_id}/reply", response_model=SupportCaseOut,
          dependencies=[Depends(require_support_token)])
def reply_case(case_id: str, payload: SupportCaseReply, request: Request, background: BackgroundTasks,
               actor: str = Depends(audit.staff_name), session: Session = Depends(get_session)) -> SupportCaseOut:
    """The reply is shown to the visitor through tracking; the staff name is kept for staff only.
    If the visitor left contact details, they are told a reply is ready (sent after the response)."""
    case = session.get(SupportCase, case_id)
    if case is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    answers_follow_up = followups.before_reply(session, case)
    now = _now()
    case.reply = payload.reply
    case.replied_at = now
    case.first_replied_at = case.first_replied_at or now
    case.replied_by = actor or None
    case.status = CaseStatus.replied
    lifecycle.clear_closed(case)
    case.updated_at = now
    session.add(case)
    audit.log(session, actor, "case.follow_up_reply" if answers_follow_up else "case.reply",
              "case", case.id, f"{case_reference(case.id)}: {payload.reply}")
    # Every reply is a new message in the conversation, so the visitor is told about each one.
    note = notify.queue_reply(session, case, str(request.base_url))
    sync = case_sync.queue(session, case, "case.replied")
    session.commit()
    if note is not None and note.status == "pending":
        background.add_task(notify.deliver, note.id)
    if sync is not None:
        background.add_task(case_sync.deliver, sync.id)
    session.refresh(case)
    return case_out(case, followups.messages(session, case.id))


def notification_out(n) -> NotificationOut:
    return NotificationOut(id=n.id, created_at=_iso(n.created_at), kind=n.kind, channel=n.channel,
                           recipient=n.recipient, status=n.status, subject=n.subject, body=n.body,
                           error=n.error, sent_at=_iso(n.sent_at), attempts=n.attempts, demo=bool(n.demo))


@app.get("/api/support-cases/{case_id}/notifications", response_model=list[NotificationOut],
         dependencies=[Depends(require_support_token)])
def case_notifications(case_id: str, session: Session = Depends(get_session)) -> list[NotificationOut]:
    """Messages sent (or kept in the demo outbox) for one case, newest first."""
    if session.get(SupportCase, case_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    return [notification_out(n) for n in notify.for_case(session, case_id)]


@app.post("/api/support-cases/{case_id}/notify", response_model=NotificationOut,
          dependencies=[Depends(require_support_token)])
def resend_notification(case_id: str, request: Request, background: BackgroundTasks,
                        actor: str = Depends(audit.staff_name), session: Session = Depends(get_session)):
    """Staff "send again" after a failure (or to remind the visitor). Only for replied cases."""
    case = session.get(SupportCase, case_id)
    if case is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    if not case.reply:
        raise HTTPException(status.HTTP_409_CONFLICT, "Case has no reply yet")
    note = notify.retry(session, case, str(request.base_url))
    if note is None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Notifications are turned off")
    audit.log(session, actor, "case.notify", "case", case.id, f"{case_reference(case.id)}: {note.channel}")
    session.commit()
    session.refresh(note)
    if note.status == "pending":
        background.add_task(notify.deliver, note.id)
    return notification_out(note)


@app.patch("/api/support-cases/{case_id}", response_model=SupportCaseOut,
           dependencies=[Depends(require_support_token)])
def update_case(case_id: str, payload: SupportCaseUpdate, background: BackgroundTasks,
                actor: str = Depends(audit.staff_name), session: Session = Depends(get_session)) -> SupportCaseOut:
    case = session.get(SupportCase, case_id)
    if case is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    old = case.status
    now = datetime.now(timezone.utc)
    if payload.status == CaseStatus.closed:
        if old != CaseStatus.closed:
            lifecycle.close(case, "staff", now)
    else:
        case.status = payload.status
        lifecycle.clear_closed(case)
    case.updated_at = now
    session.add(case)
    audit.log(session, actor, "case.status", "case", case.id,
              f"{case_reference(case.id)}: {getattr(old, 'value', old)} → {payload.status.value}")
    sync = case_sync.queue(session, case, "case.status") if old != payload.status else None
    session.commit()
    if sync is not None:
        background.add_task(case_sync.deliver, sync.id)
    session.refresh(case)
    return case_out(case, followups.messages(session, case.id))


def case_sync_out(r) -> CaseSyncOut:
    return CaseSyncOut(id=r.id, created_at=_iso(r.created_at), event=r.event, target=r.target, status=r.status,
                       payload=r.payload, external_id=r.external_id, error=r.error, attempts=r.attempts,
                       sent_at=_iso(r.sent_at), demo=bool(r.demo))


@app.get("/api/support-cases/{case_id}/syncs", response_model=list[CaseSyncOut],
         dependencies=[Depends(require_support_token)])
def case_syncs(case_id: str, session: Session = Depends(get_session)) -> list[CaseSyncOut]:
    """What was sent to the association's system for this case (or kept in the demo outbox)."""
    if session.get(SupportCase, case_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    return [case_sync_out(r) for r in case_sync.for_case(session, case_id)]


@app.post("/api/support-cases/{case_id}/sync", response_model=CaseSyncOut,
          dependencies=[Depends(require_support_token)])
def resend_case_sync(case_id: str, background: BackgroundTasks, actor: str = Depends(audit.staff_name),
                     session: Session = Depends(get_session)) -> CaseSyncOut:
    """Staff "send again": retries the last failed event, or sends the case again."""
    case = session.get(SupportCase, case_id)
    if case is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Case not found")
    row = case_sync.retry(session, case)
    if row is None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Case sync is turned off")
    audit.log(session, actor, "case.sync", "case", case.id, f"{case_reference(case.id)}: {row.event} → {row.target}")
    session.commit()
    session.refresh(row)
    if row.status == "pending":
        background.add_task(case_sync.deliver, row.id)
    return case_sync_out(row)


# FAQ: read-only for visitors, staff can approve new entries.
@app.get("/api/faq", response_model=list[FaqCategory])
def faq(session: Session = Depends(get_session)) -> list[FaqCategory]:
    return get_faq(session)


@app.get("/api/unanswered", response_model=list[UnansweredOut],
         dependencies=[Depends(require_support_token)])
def list_unanswered(sort: str = "count", p: overview.Period = Depends(overview.period),
                    session: Session = Depends(get_session)) -> list[UnansweredOut]:
    order = (UnansweredQuestion.last_seen.desc(),) if sort == "recent" else \
        (UnansweredQuestion.count.desc(), UnansweredQuestion.last_seen.desc())
    rows = session.exec(select(UnansweredQuestion).where(UnansweredQuestion.resolved == False,  # noqa: E712
                                                         *p.where(UnansweredQuestion.last_seen))
                        .order_by(*order))
    return [UnansweredOut(id=r.id, question=r.question, count=r.count,
                          last_seen=r.last_seen.isoformat()) for r in rows]


@app.get("/api/unanswered/export.csv", dependencies=[Depends(require_support_token)])
def export_unanswered(lang: Literal["ar", "en"] = "ar", include_resolved: bool = True,
                      p: overview.Period = Depends(overview.period),
                      actor: str = Depends(audit.staff_name),
                      session: Session = Depends(get_session)) -> Response:
    query = select(UnansweredQuestion).where(*p.where(UnansweredQuestion.last_seen)) \
        .order_by(UnansweredQuestion.count.desc(), UnansweredQuestion.last_seen.desc())
    if not include_resolved:
        query = query.where(UnansweredQuestion.resolved == False)  # noqa: E712
    labels = LABELS[lang]
    rows = [[q.question, q.count, local_time(q.first_seen), local_time(q.last_seen),
             labels["resolved" if q.resolved else "pending"]] for q in session.exec(query)]
    audit.log(session, actor, "export.unanswered", summary=f"{len(rows)}")
    session.commit()
    return csv_response("unanswered", lang, rows)


@app.get("/api/unanswered/stats", response_model=UnansweredStats,
         dependencies=[Depends(require_support_token)])
def unanswered_stats(p: overview.Period = Depends(overview.period),
                     session: Session = Depends(get_session)) -> UnansweredStats:
    counts = session.exec(select(UnansweredQuestion.count)
                          .where(UnansweredQuestion.resolved == False,  # noqa: E712
                                 *p.where(UnansweredQuestion.last_seen))).all()
    return UnansweredStats(pending=len(counts),
                           high_frequency=sum(c >= HIGH_FREQUENCY_THRESHOLD for c in counts),
                           approved_answers=approved_count(session),
                           high_frequency_threshold=HIGH_FREQUENCY_THRESHOLD)


@app.post("/api/unanswered/{question_id}/promote", status_code=status.HTTP_201_CREATED,
          dependencies=[Depends(require_support_token)])
def promote_unanswered(question_id: str, payload: FaqCreate, actor: str = Depends(audit.staff_name),
                       session: Session = Depends(get_session)) -> dict:
    row = session.get(UnansweredQuestion, question_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Question not found")
    if payload.category_id not in category_ids(session):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Unknown category_id")
    entry = add_approved(session, category_id=payload.category_id, question=payload.question.strip(),
                         answer=payload.answer.strip(), source_title=payload.source_title.strip(),
                         source_url=(payload.source_url or "").strip() or None, unanswered_id=row.id,
                         question_en=payload.question_en, answer_en=payload.answer_en,
                         source_title_en=payload.source_title_en)
    row.resolved = True
    session.add(row)
    audit.log(session, actor, "faq.promote", "faq", entry.id, payload.question.strip())
    session.commit()
    refresh_index()
    return {"id": entry.id, "category_id": entry.category_id}


# ---------- FAQ editor (idea 68) and action log (idea 66) ----------
def _check_category(session: Session, category_id: str) -> None:
    if category_id not in category_ids(session):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Unknown category_id")


@app.get("/api/staff/faq-items", response_model=list[FaqItemAdmin],
         dependencies=[Depends(require_support_token)])
def staff_faq_items(session: Session = Depends(get_session)) -> list[FaqItemAdmin]:
    return admin_items(session, audit.last_by_target(session, "faq"))


@app.post("/api/staff/faq-items", status_code=status.HTTP_201_CREATED,
          dependencies=[Depends(require_support_token)])
def staff_create_faq(payload: FaqItemWrite, actor: str = Depends(audit.staff_name),
                     session: Session = Depends(get_session)) -> dict:
    _check_category(session, payload.category_id)
    item = write_item(session, payload)
    audit.log(session, actor, "faq.create", "faq", item.id, question_text(item))
    session.commit()
    refresh_index()
    return {"id": item.id}


@app.put("/api/staff/faq-items/{item_id}", dependencies=[Depends(require_support_token)])
def staff_update_faq(item_id: str, payload: FaqItemWrite, actor: str = Depends(audit.staff_name),
                     session: Session = Depends(get_session)) -> dict:
    item = session.get(FaqItemRow, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "FAQ item not found")
    _check_category(session, payload.category_id)
    write_item(session, payload, item)
    audit.log(session, actor, "faq.update", "faq", item.id, question_text(item))
    session.commit()
    refresh_index()
    return {"id": item.id}


@app.post("/api/staff/faq-items/{item_id}/approve", dependencies=[Depends(require_support_token)])
def staff_approve_faq(item_id: str, actor: str = Depends(audit.staff_name),
                      session: Session = Depends(get_session)) -> dict:
    """Marks initial (seeded) content as approved by the association; logged with who approved it."""
    item = session.get(FaqItemRow, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "FAQ item not found")
    if item.demo or item.pending_review:  # initial content, or imported from Excel and waiting for review
        item.demo = item.pending_review = False
        item.checked_at = datetime.now(timezone.utc).date()
        session.add(item)
        audit.log(session, actor, "faq.approve", "faq", item.id, question_text(item))
        session.commit()
        refresh_index()
    return {"id": item.id, "approved": True}


# ---------- Excel: export workbook, knowledge template and import (app/sheets.py) ----------
def _xlsx(data: bytes, name: str) -> Response:
    stamp = datetime.now(cases.RIYADH).strftime("%Y-%m-%d")
    return Response(data, media_type=sheets.XLSX,
                    headers={"Content-Disposition": f'attachment; filename="supercx-{name}-{stamp}.xlsx"'})


@app.get("/api/staff/export.xlsx", dependencies=[Depends(require_support_token)])
def export_xlsx(lang: Literal["ar", "en"] = "ar", contact: bool = False, p: overview.Period = Depends(overview.period),
                actor: str = Depends(audit.staff_name), session: Session = Depends(get_session)) -> Response:
    """One workbook: summary, requests, unanswered questions and the knowledge base. Contact
    details only with contact=true (logged)."""
    data = sheets.export_workbook(session, lang, p.first, p.last, p.where(SupportCase.created_at),
                                  p.where(UnansweredQuestion.last_seen), include_contact=contact)
    audit.log(session, actor, "export.workbook", summary="with contact" if contact else "")
    session.commit()
    return _xlsx(data, "report")


@app.get("/api/staff/faq-items/template.xlsx", dependencies=[Depends(require_support_token)])
def knowledge_template(lang: Literal["ar", "en"] = "ar", session: Session = Depends(get_session)) -> Response:
    return _xlsx(sheets.template_workbook(session, lang), "knowledge-template")


def _preview_out(preview: "sheets.Preview") -> dict:
    return {"counts": preview.counts(),
            "rows": [{"row": r.number, "action": r.action, "issues": r.issues, "fixes": r.fixes,
                      "question": (r.values.get("question_ar") or r.values.get("question_en") or "")[:200],
                      "existing": r.existing}
                     for r in preview.rows][:sheets.MAX_ROWS]}


@app.post("/api/staff/faq-items/import", dependencies=[Depends(require_support_token)])
async def import_knowledge(request: Request, apply: bool = False, actor: str = Depends(audit.staff_name)):
    """The knowledge sheet (template or export), sent as the raw file. Without apply: the cleaned
    preview, nothing saved. With apply: the same reading, then new rows saved waiting for review and
    rows with an ID updated."""
    data = await request.body()
    with Session(engine) as session:
        try:
            preview = sheets.read_import(session, data)
        except sheets.ImportError_ as err:
            return JSONResponse({"detail": {"code": err.code}}, status_code=status.HTTP_422_UNPROCESSABLE_CONTENT)
        out = _preview_out(preview)
        if not apply:
            return out
        created, updated = sheets.apply_import(session, preview)
        for item in created:
            audit.log(session, actor, "faq.import", "faq", item.id, question_text(item))
        for item in updated:
            audit.log(session, actor, "faq.update", "faq", item.id, question_text(item))
        session.commit()
    if created or updated:
        refresh_index()
    return {**out, "saved": {"created": len(created), "updated": len(updated)}}


@app.delete("/api/staff/faq-items/{item_id}", status_code=status.HTTP_204_NO_CONTENT,
            dependencies=[Depends(require_support_token)])
def staff_delete_faq(item_id: str, actor: str = Depends(audit.staff_name),
                     session: Session = Depends(get_session)) -> Response:
    item = session.get(FaqItemRow, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "FAQ item not found")
    audit.log(session, actor, "faq.delete", "faq", item.id, question_text(item))
    session.delete(item)
    session.commit()
    refresh_index()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/api/audit-log", response_model=list[AuditOut], dependencies=[Depends(require_support_token)])
def audit_log(target_id: Optional[str] = None, limit: int = 100,
              session: Session = Depends(get_session)) -> list[AuditOut]:
    return audit.entries(session, target_id, min(max(limit, 1), 500))


# ---------- Staff overview ----------
@app.get("/api/overview", response_model=Overview, dependencies=[Depends(require_support_token)])
def staff_overview(p: overview.Period = Depends(overview.period),
                   session: Session = Depends(get_session)) -> Overview:
    """Defaults to the last 7 days when no dates are given."""
    if lifecycle.auto_close(session):
        session.commit()
    return overview.build(session, p)


@app.get("/api/staff/counts", dependencies=[Depends(require_support_token)])
def staff_counts(session: Session = Depends(get_session)) -> dict:
    """Small numbers for the sidebar badges."""
    new = session.exec(select(func.count()).select_from(SupportCase)
                       .where(SupportCase.status == CaseStatus.new)).one()
    return {"new_cases": new}


# ---------- Daily overdue email to the team ----------
def digest_run_out(r) -> DigestRun:
    return DigestRun(created_at=_iso(r.created_at), manual=r.key.startswith("manual-"), status=r.status,
                     cases=r.cases, recipient=r.recipient, error=r.error, sent_by=r.sent_by)


@app.get("/api/staff/digest", response_model=DigestState, dependencies=[Depends(require_support_token)])
def digest_state(session: Session = Depends(get_session)) -> DigestState:
    return DigestState(enabled=config.OVERDUE_DIGEST, ready=digest.ready(), hour=config.OVERDUE_DIGEST_HOUR,
                       recipient=digest.masked(digest.recipient()), overdue_now=len(digest.overdue_cases(session)),
                       recent=[digest_run_out(r) for r in digest.recent(session)])


@app.post("/api/staff/digest/send", response_model=DigestRun)
def digest_send_now(who: staff_accounts.Staff = Depends(require_admin), actor: str = Depends(audit.staff_name),
                    session: Session = Depends(get_session)) -> DigestRun:
    """Admin: send the overdue email now (e.g. to check the setup). Nothing is sent if nothing is overdue."""
    if not digest.recipient() or not mailer.configured():
        raise HTTPException(status.HTTP_409_CONFLICT, {"code": "not_configured"})
    row = digest.send_now(session, actor)
    audit.log(session, actor, "digest.send", summary=f"{row.status}: {row.cases}")
    session.commit()
    return digest_run_out(row)


# ---------- Smart alerts (idea 62) ----------
# Late requests are not an alert: the overview's "overdue" indicator and the
# "needs a reply" tab already show them, by the same expected reply time.
@app.get("/api/alerts", response_model=list[Alert], dependencies=[Depends(require_support_token)])
def alerts(session: Session = Depends(get_session)) -> list[Alert]:
    now = _now()
    frequent = session.exec(select(func.count()).select_from(UnansweredQuestion).where(
        UnansweredQuestion.resolved == False,  # noqa: E712
        UnansweredQuestion.count >= HIGH_FREQUENCY_THRESHOLD)).one()
    complaints = session.exec(select(func.count()).select_from(SupportCase).where(
        SupportCase.category == CaseCategory.complaint.value,
        SupportCase.created_at > now - timedelta(days=7))).one()
    found = [Alert(kind="high_frequency_unanswered", count=frequent, threshold=HIGH_FREQUENCY_THRESHOLD),
             Alert(kind="complaints_spike", count=complaints, threshold=ALERT_COMPLAINTS_PER_WEEK)]
    return [a for a in found if a.count >= (a.threshold if a.kind == "complaints_spike" else 1)]


# ---------- Verification (idea 33): a real code by email; unavailable until email is configured ----------
@app.get("/api/verify/channels")
def verify_channels() -> dict:
    return otp.channels()


def _otp_error(err: otp.OtpError) -> JSONResponse:
    detail = {"code": err.code}
    if err.retry_after is not None:
        detail["retry_after"] = err.retry_after
    if err.attempts_left is not None:
        detail["attempts_left"] = err.attempts_left
    headers = {"Retry-After": str(err.retry_after)} if err.retry_after else None
    return JSONResponse({"detail": detail}, status_code=err.status, headers=headers)


def _target(payload: VerifySend) -> tuple[str, str, str]:
    """(channel, normalized identity, delivery address) or 422. Codes go by email only."""
    email = normalize_email(payload.email or "")
    if email is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Invalid email address")
    return "email", email, email


@app.post("/api/verify/send")
def verify_send(payload: VerifySend, request: Request, session: Session = Depends(get_session)):
    channel, target, deliver_to = _target(payload)
    if not otp.email_configured():  # no email service: no code can be sent, and none is ever accepted
        return _otp_error(otp.OtpError("unavailable", 503))
    # Each address has its own limit (otp.py); this one stops one visitor mailing many addresses.
    wait = cases.code_send_limit.hit(_client_ip(request))
    if wait:
        return _otp_error(otp.OtpError("rate_limited", 429, retry_after=wait))
    try:
        otp.send_code(session, channel, target, deliver_to, payload.lang)
    except otp.OtpError as err:
        return _otp_error(err)
    return {"sent": True, "channel": channel, "code_length": otp.CODE_LENGTH,
            "expires_in": int(otp.CODE_TTL.total_seconds())}


@app.post("/api/verify/check", response_model=MembershipStatus)
def verify_check(payload: VerifyCheck, session: Session = Depends(get_session)):
    channel, target, _ = _target(payload)
    if not valid_code(payload.code):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Code must be 4 digits")
    try:
        otp.check_code(session, channel, target, normalize_code(payload.code))
    except otp.OtpError as err:
        return _otp_error(err)
    try:
        return lookup(email=target)
    except RegistryUnavailable:
        # The code was right; the registry didn't answer. Nothing about the person is shown.
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "registry_unavailable")


@app.get("/", include_in_schema=False)
def chat_page() -> HTMLResponse:
    """The assistant's name comes from config (ASSISTANT_NAME_AR / _EN), written into the page once."""
    with open("static/index.html", encoding="utf-8") as f:
        page = f.read()
    page = page.replace("__ASSISTANT_NAME_AR__", escape(config.ASSISTANT_NAME_AR, quote=True)) \
               .replace("__ASSISTANT_NAME_EN__", escape(config.ASSISTANT_NAME_EN, quote=True))
    return HTMLResponse(page)


@app.get("/api/config")
def public_config() -> dict:
    return {"assistant_name": {"ar": config.ASSISTANT_NAME_AR, "en": config.ASSISTANT_NAME_EN}}


@app.get("/support", include_in_schema=False)
def support_page() -> FileResponse:
    return FileResponse("static/support.html")


@app.get("/faq", include_in_schema=False)
def faq_page() -> FileResponse:
    return FileResponse("static/faq.html")


app.mount("/static", StaticFiles(directory="static"), name="static")
