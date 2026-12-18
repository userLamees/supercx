"""How a request ends, and how it comes back.

new → in_progress → replied → closed. A request closes in one of three ways, kept in closed_reason:
- "helpful": the visitor rated the reply "أفادني". If they change it to "لم يفدني", the request
  goes back to "replied" (it was never really solved).
- "auto": AUTO_CLOSE_DAYS after the latest reply with no word from the visitor.
- "staff": a staff member closed it.
- "self_service": while waiting, the visitor found their answer among the suggested approved
  answers (suggest.py) and closed it themselves.
("legacy": closed before the reason was recorded.)

A closed request is not a dead end: a follow-up from the visitor reopens it as "new", and the
follow-up is marked reopened=True so the overview can count reopened requests. A new staff reply
on a closed request makes it "replied" again.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional

from sqlmodel import Session, select

from . import config
from .db import CaseMessage, SupportCase
from .schemas import CaseStatus

REASONS = ("helpful", "auto", "staff", "legacy", "self_service")


def _aware(dt: Optional[datetime]) -> Optional[datetime]:
    return dt if dt is None or dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _status(case: SupportCase) -> str:
    return getattr(case.status, "value", case.status)


def close(case: SupportCase, reason: str, now: datetime) -> None:
    case.status = CaseStatus.closed
    case.closed_at, case.closed_reason = now, reason
    case.updated_at = now


def clear_closed(case: SupportCase) -> None:
    case.closed_at, case.closed_reason = None, None


def after_rating(case: SupportCase, rating: str, now: datetime) -> None:
    """ "أفادني" closes a replied request; "لم يفدني" undoes a close that came from "أفادني"."""
    if rating == "helpful" and _status(case) == CaseStatus.replied.value:
        close(case, "helpful", now)
    elif rating == "not_helpful" and _status(case) == CaseStatus.closed.value and case.closed_reason == "helpful":
        case.status = CaseStatus.replied
        clear_closed(case)
        case.updated_at = now


def on_follow_up(case: SupportCase, message: CaseMessage) -> None:
    """Called before a follow-up turns the request back to "new"."""
    if _status(case) == CaseStatus.closed.value:
        message.reopened = True
    clear_closed(case)


def auto_close(session: Session, now: Optional[datetime] = None) -> int:
    """Closes replied requests nobody answered for AUTO_CLOSE_DAYS. Not committed. Returns how many."""
    if config.AUTO_CLOSE_DAYS <= 0:
        return 0
    now = now or datetime.now(timezone.utc)
    cutoff = now - timedelta(days=config.AUTO_CLOSE_DAYS)
    closed = 0
    for case in session.exec(select(SupportCase).where(SupportCase.status == CaseStatus.replied,
                                                       SupportCase.replied_at.is_not(None))):
        if _aware(case.replied_at) <= cutoff:
            close(case, "auto", now)
            session.add(case)
            closed += 1
    return closed
