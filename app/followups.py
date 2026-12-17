"""The conversation on a case after the first reply, and the visitor's rating of the reply.

- The visitor (with the case number and tracking code) can rate the latest reply as helpful or
  not, and can write a follow-up once the team has replied. A follow-up puts the case back to
  "new"; the expected reply time then counts from the follow-up.
- One follow-up at a time: the visitor can write again after the team answers. At most
  MAX_FOLLOW_UPS per case, so a case can't turn into an open chat line.
- Every new team reply is a new message: the earlier reply is kept in the conversation and the
  new one becomes the case's latest reply. The rating is cleared: it was about the earlier reply.
- Follow-up text is redacted like the first question (no emails or phone numbers kept).
"""
from datetime import datetime, timezone
from typing import Optional

from sqlmodel import Session, select

from . import lifecycle
from .db import CaseMessage, SupportCase
from .redact import redact
from .schemas import CaseStatus

MAX_FOLLOW_UPS = 5
RATINGS = ("helpful", "not_helpful")


class FollowUpError(Exception):
    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def _aware(dt: Optional[datetime]) -> Optional[datetime]:
    return dt if dt is None or dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def messages(session: Session, case_id: str) -> list[CaseMessage]:
    return list(session.exec(select(CaseMessage).where(CaseMessage.case_id == case_id)
                             .order_by(CaseMessage.created_at)))


def pending(case: SupportCase, msgs: list[CaseMessage]) -> bool:
    """The visitor wrote after the latest reply and is waiting for an answer."""
    replied = _aware(case.replied_at)
    return any(m.author == "member" and (replied is None or _aware(m.created_at) > replied) for m in msgs)


def can_follow_up(case: SupportCase, msgs: list[CaseMessage]) -> bool:
    """The visitor can add to a request at any time (before or after a reply), up to the limit."""
    return sum(m.author == "member" for m in msgs) < MAX_FOLLOW_UPS


def due_from(case: SupportCase) -> datetime:
    """The expected reply time counts from the latest follow-up, or from when the case was sent."""
    return case.awaiting_since or case.created_at


def rate(session: Session, case: SupportCase, rating: str, now: datetime) -> None:
    if not case.reply:
        raise FollowUpError("no_reply")
    case.rating, case.rated_at = rating, now
    lifecycle.after_rating(case, rating, now)
    session.add(case)


def add_follow_up(session: Session, case: SupportCase, text: str, now: datetime) -> CaseMessage:
    msgs = messages(session, case.id)
    if sum(m.author == "member" for m in msgs) >= MAX_FOLLOW_UPS:
        raise FollowUpError("too_many_follow_ups")
    # Adding detail to a request still waiting for its reply keeps its place and its expected
    # reply time; a follow-up after a reply (or on a closed request) starts a new wait.
    adding = case.status != CaseStatus.closed and (not case.reply or pending(case, msgs))
    message = CaseMessage(case_id=case.id, author="member", text=redact(text)[:2000], created_at=now)
    lifecycle.on_follow_up(case, message)
    if not adding:
        case.status = CaseStatus.new
        case.awaiting_since = now
    case.updated_at = now
    session.add(message)
    session.add(case)
    return message


def before_reply(session: Session, case: SupportCase) -> bool:
    """Called before a staff reply is saved. The earlier reply (if any) is kept in the
    conversation and the rating cleared. Returns whether the new reply answers a follow-up."""
    if not case.reply:
        return False
    answers = pending(case, messages(session, case.id))
    session.add(CaseMessage(case_id=case.id, author="team", text=case.reply,
                            staff_name=case.replied_by, created_at=case.replied_at or case.updated_at))
    case.rating, case.rated_at, case.awaiting_since = None, None, None
    return answers
