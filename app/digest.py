"""The daily email to the team about requests past the expected reply time.

- Once a day at OVERDUE_DIGEST_HOUR (Riyadh time), on business days (Sunday to Thursday), the app
  lists the "new" requests past their due date (a follow-up restarts the clock) and emails the
  list to TEAM_ALERT_EMAIL (or CASE_EMAIL_TO). Nothing is sent when nothing is overdue.
- Each automatic run is one StaffDigest row keyed by the date, so restarts or several workers
  never send it twice. A failed send is tried again on the next check, up to MAX_ATTEMPTS.
- The email holds case numbers, types and dates only: no request text and no contact details.
  The team opens the requests in the staff dashboard.
- It also lists the requests due within one business day ("due soon"), so the team can answer
  them before they are late (followup.py). It is sent when either list has something.
- build() also makes the admins' escalation email (followup.escalate_once).
- Demo requests (app.seed_demo) are left out. Staff can also send it now from the dashboard.
"""
import asyncio
import logging
from datetime import datetime, timedelta, timezone
from html import escape
from typing import Optional
from uuid import uuid4

from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from . import config, mailer
from .cases import RIYADH, WEEKEND, case_reference, due_at, is_overdue
from .db import StaffDigest, SupportCase, engine
from .integrations.team_email import (CATEGORY, FONT, INDIGO, INK, LINE, PAPER, SLATE, TEXT, arabic_date)
from .schemas import CaseStatus

log = logging.getLogger(__name__)

MAX_ATTEMPTS = 3
CHECK_EVERY = timedelta(minutes=10)
LIST_LIMIT = 30                       # cases listed in the email; the rest are counted
ESCALATION = "escalation-"            # StaffDigest keys of the admins' escalation email


def _now() -> datetime:
    return datetime.now(timezone.utc)


def recipient() -> str:
    return config.TEAM_ALERT_EMAIL or config.CASE_EMAIL_TO


def ready() -> bool:
    """On, with somewhere to send it and a way to send email."""
    return config.OVERDUE_DIGEST and bool(recipient()) and mailer.configured()


def masked(to: str) -> str:
    name, _, domain = to.partition("@")
    return f"{name[:1]}***@{domain}" if domain else ""


def overdue_cases(session: Session, now: Optional[datetime] = None) -> list[SupportCase]:
    now = now or _now()
    rows = session.exec(select(SupportCase).where(SupportCase.status == CaseStatus.new,
                                                  SupportCase.demo == False)  # noqa: E712
                        .order_by(SupportCase.created_at)).all()
    return [c for c in rows if is_overdue(c.awaiting_since or c.created_at, c.status, now)]


def _business_days_late(since: datetime, now: datetime) -> int:
    """Whole business days past the due date (at least 1 for an overdue case)."""
    day = due_at(since).astimezone(RIYADH).date()
    today, late = now.astimezone(RIYADH).date(), 0
    while day < today:
        day += timedelta(days=1)
        late += day.weekday() not in WEEKEND
    return max(late, 1)


def _soon_parts(soon: list[SupportCase]) -> tuple[list[str], str]:
    """The "due soon" section: (text lines, html)."""
    if not soon:
        return [], ""
    refs = [case_reference(c.id) for c in soon[:LIST_LIMIT]]
    more = len(soon) - len(refs)
    tail = f" و{more} أخرى" if more > 0 else ""
    text = ["", f"تستحق خلال يوم عمل ({len(soon)}): ردّوا عليها قبل أن تتأخر:", "- " + "، ".join(refs) + tail]
    html = (f'<h2 style="margin:28px 0 8px;color:{INK};font-size:17px">تستحق خلال يوم عمل: {len(soon)}</h2>'
            f'<p style="margin:0;color:{SLATE};font-size:14px;line-height:1.9">ردّوا عليها قبل أن تتأخر: '
            f'<span dir="ltr">{escape("، ".join(refs))}</span>{escape(tail)}</p>')
    return text, html


def build(found: list[SupportCase], now: datetime, soon: Optional[list[SupportCase]] = None,
          escalation: bool = False) -> tuple[str, str, str]:
    """(subject, plain text, html). `escalation`: the admins' email about requests late for days."""
    n = len(found)
    soon = soon or []
    if escalation:
        subject = f"تصعيد: طلبات متأخرة منذ {config.ESCALATE_AFTER_DAYS} أيام عمل أو أكثر: {n}"
        heading = f"{n} طلبات متأخرة تحتاج تدخلك"
        lead = f"تجاوزت موعد الرد بـ{config.ESCALATE_AFTER_DAYS} أيام عمل أو أكثر ولم يرد عليها أحد. الأقدم أولًا."
    elif n:
        subject = f"طلبات متأخرة عن موعد الرد: {n}"
        heading, lead = f"{n} طلبات تجاوزت موعد الرد", "لم يرد عليها أحد بعد. الأقدم أولًا."
    else:
        subject = f"طلبات تستحق الرد خلال يوم عمل: {len(soon)}"
        heading, lead = "لا طلبات متأخرة اليوم", "لكن هذه الطلبات تستحق الرد خلال يوم عمل."
    link = f"{config.PUBLIC_BASE_URL}/support#cases" if config.PUBLIC_BASE_URL else None
    rows = []
    for c in found[:LIST_LIMIT]:
        since = c.awaiting_since or c.created_at
        rows.append((case_reference(c.id), CATEGORY.get(c.category or "inquiry", c.category),
                     arabic_date(since.isoformat() if since.tzinfo else since.replace(tzinfo=timezone.utc).isoformat(),
                                 with_time=False),
                     f"{_business_days_late(since, now)} يوم عمل", "متابعة" if c.awaiting_since else "طلب جديد"))
    more = n - len(rows)

    text = [subject, "", lead, ""]
    text += [f"- {ref} · {cat} · {kind} · منذ {since} · متأخر {late}" for ref, cat, since, late, kind in rows]
    if more > 0:
        text += [f"- و{more} طلبات أخرى"]
    soon_text, soon_html = _soon_parts(soon)
    text += soon_text
    if link:
        text += ["", f"افتح حالات الدعم في لوحة الموظف: {link}"]
    text += ["", "رسالة آلية يومية من مساعد جمعية تجربة العميل. لا تحتوي نص الطلبات ولا بيانات أصحابها."]

    cell = f"padding:10px 8px;border-bottom:1px solid {LINE};font-size:14px;color:{TEXT};text-align:right"
    head = f"padding:8px;border-bottom:1px solid {LINE};font-size:13px;color:{SLATE};text-align:right;font-weight:400"
    table = "".join(
        f'<tr><td style="{cell}" dir="ltr"><strong>{escape(ref)}</strong></td><td style="{cell}">{escape(cat)}</td>'
        f'<td style="{cell}">{escape(kind)}</td><td style="{cell}">{escape(since)}</td><td style="{cell}">{escape(late)}</td></tr>'
        for ref, cat, since, late, kind in rows)
    table_html = (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0">'
                  f'<tr><th style="{head}">رقم الحالة</th><th style="{head}">النوع</th><th style="{head}">الحالة</th>'
                  f'<th style="{head}">منذ</th><th style="{head}">التأخير</th></tr>{table}</table>') if rows else ""
    more_html = f'<p style="margin:12px 0 0;color:{SLATE};font-size:14px">و{more} طلبات أخرى في لوحة الموظف.</p>' if more > 0 else ""
    button = (f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 4px"><tr>'
              f'<td style="background:{INDIGO};border-radius:8px"><a href="{escape(link)}" style="display:inline-block;'
              f'padding:12px 24px;color:#FFFFFF;font-size:15px;font-weight:700;text-decoration:none">فتح حالات الدعم</a>'
              f'</td></tr></table>') if link else ""
    html = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{escape(subject)}</title></head>
<body style="margin:0;padding:0;background:{PAPER}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{PAPER}" dir="rtl">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#FFFFFF;border:1px solid {LINE};border-radius:14px;font-family:{FONT};text-align:right" dir="rtl">
<tr><td style="padding:28px">
<span style="color:{INDIGO};font-size:16px;font-weight:700">جمعية تجربة العميل</span>
<h1 style="margin:12px 0 8px;color:{INK};font-size:22px;line-height:1.4">{escape(heading)}</h1>
<p style="margin:0 0 20px;color:{SLATE};font-size:15px;line-height:1.7">{escape(lead)}</p>
{table_html}
{more_html}
{soon_html}
{button}
<p style="margin:24px 0 0;color:{SLATE};font-size:13px;line-height:1.7">رسالة آلية يومية. لا تحتوي نص الطلبات ولا بيانات أصحابها.</p>
</td></tr></table>
</td></tr></table>
</body></html>"""
    return subject, "\n".join(text), html


def _send(session: Session, row: StaffDigest, found: list[SupportCase], now: datetime) -> StaffDigest:
    from .followup import due_soon
    to = recipient()
    soon = due_soon(session, now)
    row.attempts += 1
    row.cases, row.recipient = len(found), masked(to)
    if not found and not soon:
        row.status, row.error = "nothing", None
    else:
        try:
            subject, text, html = build(found, now, soon)
            mailer.send(to, subject, text, html)
            row.status, row.error = "sent", None
        except Exception as exc:  # noqa: BLE001 (recorded, never raised)
            log.warning("overdue digest failed: %s", type(exc).__name__)
            row.status, row.error = "failed", type(exc).__name__[:80]
    session.add(row)
    session.commit()
    session.refresh(row)
    return row


def run_once(now: Optional[datetime] = None, session: Optional[Session] = None) -> Optional[StaffDigest]:
    """The scheduled check. Returns the row when it acted, else None."""
    now = now or _now()
    local = now.astimezone(RIYADH)
    if not ready() or local.weekday() in WEEKEND or local.hour < config.OVERDUE_DIGEST_HOUR:
        return None
    own = session is None
    session = session or Session(engine)
    try:
        key = local.date().isoformat()
        row = session.exec(select(StaffDigest).where(StaffDigest.key == key)).first()
        if row is not None:
            stuck = row.status == "sending" and now - (row.created_at if row.created_at.tzinfo else
                                                       row.created_at.replace(tzinfo=timezone.utc)) > timedelta(minutes=30)
            if not (row.status == "failed" and row.attempts < MAX_ATTEMPTS) and not stuck:
                return None
        else:
            row = StaffDigest(key=key, created_at=now)
            session.add(row)
            try:
                session.commit()  # the unique key: only one worker gets past here per day
            except IntegrityError:
                session.rollback()
                return None
        return _send(session, row, overdue_cases(session, now), now)
    finally:
        if own:
            session.close()


def send_now(session: Session, actor: Optional[str]) -> StaffDigest:
    """Staff "send now": the same email, whatever the hour. Counts nothing towards the daily send."""
    now = _now()
    row = StaffDigest(key=f"manual-{uuid4()}", created_at=now, sent_by=actor or None)
    session.add(row)
    return _send(session, row, overdue_cases(session, now), now)


def recent(session: Session, limit: int = 5) -> list[StaffDigest]:
    return list(session.exec(select(StaffDigest).where(StaffDigest.key.not_like(f"{ESCALATION}%"))
                             .order_by(StaffDigest.created_at.desc()).limit(limit)))


def _auto_close() -> None:
    """Replied requests with no word from the visitor for AUTO_CLOSE_DAYS close on their own."""
    from . import lifecycle
    with Session(engine) as session:
        if lifecycle.auto_close(session):
            session.commit()


async def loop() -> None:
    """Runs for the life of the app: checks every CHECK_EVERY whether today's email is due."""
    while True:
        await asyncio.sleep(CHECK_EVERY.total_seconds())
        try:
            await asyncio.to_thread(run_once)
        except Exception:  # noqa: BLE001 (a bad check must not stop the next one)
            log.exception("overdue digest check failed")
        try:
            await asyncio.to_thread(_auto_close)
        except Exception:  # noqa: BLE001
            log.exception("auto-close check failed")
        from . import followup
        for check in (followup.send_late, followup.escalate_once):  # late emails, then the admins' escalation
            try:
                await asyncio.to_thread(check)
            except Exception:  # noqa: BLE001
                log.exception("%s failed", check.__name__)
