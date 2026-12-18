"""What happens on its own while a request waits for the team.

1. The request is sent: the visitor gets a "received" email with the case number and the usual
   reply time (only when they left an email address).
2. One business day before the reply is due: the request is listed as "due soon" in the team's
   daily email (digest.py), next to the overdue ones.
3. The expected reply time passes with no reply: the visitor gets a "late" email, once per wait
   (a follow-up starts a new wait). Its button opens the request, where approved answers close to
   their question are suggested (suggest.py); if one answers it, they can close the request.
4. ESCALATE_AFTER_DAYS business days later, still with no reply: the admins get an email listing
   those requests, once a day.

Emails to visitors are Notification rows like the reply email (notify.py): they never contain the
request text, and staff see each one on the case. Demo requests are left out. FOLLOW_UP_EMAILS=false
turns off 1 and 3; ESCALATE_AFTER_DAYS=0 turns off 4.
"""
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional

from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from . import config, mailer, notify
from .cases import RIYADH, WEEKEND, due_at, is_overdue
from .db import Notification, StaffDigest, StaffUser, SupportCase, engine
from .schemas import CaseStatus

log = logging.getLogger(__name__)

LATE_HOURS = range(8, 21)  # Riyadh time: late emails go out in the day, not at night


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _since(case: SupportCase) -> datetime:
    return _aware(case.awaiting_since or case.created_at)


# ---------- 1. received ----------
def on_created(session: Session, case: SupportCase, base_url: str) -> Optional[Notification]:
    """Queues the "received" email (not committed). None when off or there is no email address."""
    if not config.FOLLOW_UP_EMAILS or case.demo or notify.route(case.contact)[0] != "email":
        return None
    return notify.queue(session, case, base_url, "case.received")


# ---------- 2. due soon (listed in the team's daily email) ----------
def due_soon(session: Session, now: Optional[datetime] = None) -> list[SupportCase]:
    """New requests not yet overdue whose reply is due within one business day."""
    now = now or _now()
    limit = due_at(now, 1)
    rows = session.exec(select(SupportCase).where(SupportCase.status == CaseStatus.new,
                                                  SupportCase.demo == False)  # noqa: E712
                        .order_by(SupportCase.created_at)).all()
    return [c for c in rows if _since(c) <= now and not is_overdue(_since(c), c.status, now)
            and due_at(_since(c)) <= limit]


# ---------- 3. late ----------
def late_cases(session: Session, now: Optional[datetime] = None) -> list[SupportCase]:
    """Overdue requests with an email address whose visitor hasn't had a "late" email for this wait."""
    now = now or _now()
    found = []
    for case in session.exec(select(SupportCase).where(SupportCase.status == CaseStatus.new,
                                                       SupportCase.demo == False)):  # noqa: E712
        if not is_overdue(_since(case), case.status, now) or notify.route(case.contact)[0] != "email":
            continue
        sent = session.exec(select(Notification).where(Notification.case_id == case.id,
                                                       Notification.kind == "case.late")).all()
        if any(_aware(n.created_at) >= _since(case) for n in sent):
            continue
        found.append(case)
    return found


def send_late(now: Optional[datetime] = None) -> int:
    """The scheduled check: queues and sends the "late" emails. Returns how many were queued."""
    now = now or _now()
    if not config.FOLLOW_UP_EMAILS or now.astimezone(RIYADH).hour not in LATE_HOURS:
        return 0
    with Session(engine) as session:
        notes = [notify.queue(session, c, config.PUBLIC_BASE_URL, "case.late") for c in late_cases(session, now)]
        for note in notes:
            note.created_at = now
        session.commit()
        ids = [n.id for n in notes]
    for note_id in ids:
        notify.deliver(note_id)
    return len(ids)


# ---------- 4. escalation to the admins ----------
def business_days_late(since: datetime, now: datetime) -> int:
    """Whole business days past the due date (0 when not yet due)."""
    day = due_at(since).astimezone(RIYADH).date()
    today, late = now.astimezone(RIYADH).date(), 0
    while day < today:
        day += timedelta(days=1)
        late += day.weekday() not in WEEKEND
    return late


def escalated(session: Session, now: Optional[datetime] = None) -> list[SupportCase]:
    now = now or _now()
    if config.ESCALATE_AFTER_DAYS <= 0:
        return []
    rows = session.exec(select(SupportCase).where(SupportCase.status == CaseStatus.new,
                                                  SupportCase.demo == False)  # noqa: E712
                        .order_by(SupportCase.created_at)).all()
    return [c for c in rows if is_overdue(_since(c), c.status, now)
            and business_days_late(_since(c), now) >= config.ESCALATE_AFTER_DAYS]


def admin_emails(session: Session) -> list[str]:
    return [u.email for u in session.exec(select(StaffUser).where(StaffUser.role == "admin",
                                                                  StaffUser.active == True,  # noqa: E712
                                                                  StaffUser.demo == False))]  # noqa: E712


def escalate_once(now: Optional[datetime] = None) -> Optional[StaffDigest]:
    """Once a day at OVERDUE_DIGEST_HOUR on business days: the admins get the requests late by
    ESCALATE_AFTER_DAYS or more. Returns the row when it acted."""
    from . import digest
    now = now or _now()
    local = now.astimezone(RIYADH)
    if (config.ESCALATE_AFTER_DAYS <= 0 or not mailer.configured() or local.weekday() in WEEKEND
            or local.hour < config.OVERDUE_DIGEST_HOUR):
        return None
    with Session(engine) as session:
        to = admin_emails(session)
        if not to:
            return None
        key = f"{digest.ESCALATION}{local.date().isoformat()}"
        if session.exec(select(StaffDigest).where(StaffDigest.key == key)).first() is not None:
            return None
        row = StaffDigest(key=key, created_at=now)
        session.add(row)
        try:
            session.commit()  # the unique key: one send a day, whatever the number of workers
        except IntegrityError:
            session.rollback()
            return None
        found = escalated(session, now)
        row.attempts, row.cases, row.recipient = 1, len(found), digest.masked(to[0])
        row.status = "nothing"
        if found:
            try:
                subject, text, html = digest.build(found, now, escalation=True)
                for address in to:
                    mailer.send(address, subject, text, html)
                row.status = "sent"
            except Exception as exc:  # noqa: BLE001 (recorded, never raised)
                log.warning("escalation email failed: %s", type(exc).__name__)
                row.status, row.error = "failed", type(exc).__name__[:80]
        session.add(row)
        session.commit()
        session.refresh(row)
        return row
