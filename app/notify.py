"""Tell the visitor about their case by email (Brevo API or SMTP, see mailer.py): the team replied
(case.reply), the request was received (case.received), or the reply is late (case.late, see
followup.py).

- The message goes to the email address the visitor gave with consent. Any other contact
  (an older case with a phone number) is skipped and shown to staff as "unsupported".
- The message carries the case number and a button only (reply_email.py), never the reply itself
  or the tracking code. The button's link holds a one-off key made when the email is sent: it
  opens the request directly, without the tracking code, for reply_email.LINK_DAYS. Only the key's
  salted hash is stored; the body kept for staff has the link without the key.
- With a provider configured the message is sent for real. Without one, it is kept in a demo
  outbox (status "simulated") that staff can read, so the whole flow works with demo data.
- Every attempt is a Notification row: staff see whether it was sent, simulated, skipped or failed,
  and can send it again. A failed send never undoes the reply.
"""
import logging
from datetime import datetime, timedelta, timezone
from typing import Optional
from urllib.parse import quote

from sqlmodel import Session, select

from . import cases, config, mailer, otp, reply_email
from .cases import case_reference
from .db import Notification, SupportCase, engine
from .verify import normalize_email

log = logging.getLogger(__name__)

MAX_ATTEMPTS = 5

def _now() -> datetime:
    return datetime.now(timezone.utc)


# ---------- channel and recipient ----------
def route(contact: str) -> tuple[str, Optional[str]]:
    """('email', address) | ('none', None)."""
    email = normalize_email((contact or "").strip()) if "@" in (contact or "") else None
    return ("email", email) if email else ("none", None)


def mask(channel: str, to: Optional[str]) -> str:
    if not to:
        return ""
    name, _, domain = to.partition("@")
    return f"{name[:1]}***@{domain}"


def provider_ready(channel: str) -> bool:
    return channel == "email" and otp.email_configured()


def status_link(base_url: str, ref: str) -> str:
    base = (config.PUBLIC_BASE_URL or base_url or "").rstrip("/")
    return f"{base}/?track={quote(ref)}#requests"


def keyed_link(link: str, key: str) -> str:
    """The link with its key after the #, so the key never reaches server logs."""
    return f"{link}?key={quote(key)}"


def opens_case(session: Session, case: SupportCase, key: str) -> bool:
    """True when `key` belongs to a reply email for this case sent in the last LINK_DAYS."""
    since = _now() - timedelta(days=reply_email.LINK_DAYS)
    for note in session.exec(select(Notification).where(Notification.case_id == case.id,
                                                        Notification.link_hash != "")):
        sent = note.sent_at or note.created_at
        sent = sent if sent.tzinfo else sent.replace(tzinfo=timezone.utc)
        if sent >= since and cases.check_code(key, note.link_hash):
            return True
    return False


# ---------- senders (tests replace these) ----------
def send_email(to: str, subject: str, body: str, html: Optional[str] = None) -> None:
    mailer.send(to, subject, body, html)


SENDERS = {"email": send_email}


# ---------- queue and deliver ----------
EMAIL_KIND = {"case.reply": "reply", "case.reply_update": "reply", "case.received": "received", "case.late": "late"}


def queue_reply(session: Session, case: SupportCase, base_url: str, update: bool = False) -> Optional[Notification]:
    """Adds a Notification for a reply (not committed). Returns None when notifications are off."""
    if not config.NOTIFY_ON_REPLY:
        return None
    return queue(session, case, base_url, "case.reply_update" if update else "case.reply")


def queue(session: Session, case: SupportCase, base_url: str, kind: str) -> Notification:
    """Adds a Notification of any kind (not committed)."""
    channel, to = route(case.contact)
    ref = case_reference(case.id)
    link = status_link(base_url, ref)
    email_kind = EMAIL_KIND[kind]
    note = Notification(case_id=case.id, kind=kind,
                        channel=channel, recipient=mask(channel, to),
                        subject=reply_email.subject(case.language, ref, email_kind) if channel == "email" else "",
                        body=reply_email.plain_text(case.language, ref, link, email_kind),
                        link=link,
                        demo=channel != "none" and not provider_ready(channel))
    if channel == "none":
        note.status, note.body, note.link = "skipped", "", ""
        note.error = "no_contact" if not (case.contact or "").strip() else "unsupported_contact"
    session.add(note)
    return note


def deliver(notification_id: str) -> None:
    """Sends one queued notification in its own session (runs after the response)."""
    with Session(engine) as session:
        note = session.get(Notification, notification_id)
        if note is None or note.status not in ("pending", "failed"):
            return
        case = session.get(SupportCase, note.case_id)
        _, to = route(case.contact if case else "")
        note.attempts += 1
        if to is None:
            note.status, note.error = "skipped", "no_contact"
        elif not provider_ready(note.channel):
            note.status, note.demo, note.error = "simulated", True, None  # demo outbox: nothing leaves the app
            note.sent_at = _now()
        else:
            try:
                key = cases.new_link_key()
                link = keyed_link(note.link, key)
                ref = case_reference(case.id)
                note.link_hash = cases.hash_code(key)
                email_kind = EMAIL_KIND.get(note.kind, "reply")
                SENDERS["email"](to, note.subject, reply_email.plain_text(case.language, ref, link, email_kind),
                                 reply_email.html(case.language, ref, link, email_kind))
                note.status, note.demo, note.error, note.sent_at = "sent", False, None, _now()
            except Exception as exc:  # noqa: BLE001 (any provider error is recorded, never raised)
                log.warning("notification %s failed: %s", note.id, type(exc).__name__)
                note.status, note.error = "failed", type(exc).__name__[:80]
        session.add(note)
        session.commit()


def retry(session: Session, case: SupportCase, base_url: str) -> Optional[Notification]:
    """Staff "send again": retries the last failed attempt, or queues a new message.
    Returns None when notifications are turned off."""
    last = session.exec(select(Notification).where(Notification.case_id == case.id)
                        .order_by(Notification.created_at.desc())).first()
    if last is not None and last.status == "failed" and last.attempts < MAX_ATTEMPTS:
        last.status = "pending"
        session.add(last)
        return last
    return queue_reply(session, case, base_url, update=True)


def for_case(session: Session, case_id: str) -> list[Notification]:
    return list(session.exec(select(Notification).where(Notification.case_id == case_id)
                             .order_by(Notification.created_at.desc())))
