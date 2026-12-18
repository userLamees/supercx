"""Staff overview: date periods (Riyadh calendar days) and the numbers on the overview page.
Every number is counted from the database; nothing is estimated."""
import calendar
from datetime import date, datetime, time, timedelta, timezone
from typing import Optional

from fastapi import HTTPException, Query, status

from . import config
from sqlmodel import Session, func, select

from .cases import RIYADH, case_reference, due_at, is_overdue
from .db import CaseMessage, ChatEvent, FaqItem, SupportCase, UnansweredQuestion
from .schemas import (CaseStatus, DayCount, Metric, Overview, OverviewCase, OverviewQuestion, PreviousPeriod)

CHART_DAYS = 14
MAX_RANGE_DAYS = 366


class Period:
    """Inclusive calendar days in Riyadh time, as a UTC [start, end) range."""

    def __init__(self, first: Optional[date], last: Optional[date]):
        self.first, self.last = first, last

    @property
    def active(self) -> bool:
        return self.first is not None or self.last is not None

    @property
    def start(self) -> Optional[datetime]:
        return _utc(self.first) if self.first else None

    @property
    def end(self) -> Optional[datetime]:
        return _utc(self.last + timedelta(days=1)) if self.last else None

    def where(self, column):
        """SQL conditions for a datetime column (timezone-aware UTC bounds)."""
        conds = []
        if self.start is not None:
            conds.append(column >= self.start)
        if self.end is not None:
            conds.append(column < self.end)
        return conds


def _utc(day: date) -> datetime:
    return datetime.combine(day, time.min, tzinfo=RIYADH).astimezone(timezone.utc)


def today() -> date:
    return datetime.now(RIYADH).date()


def period(date_from: Optional[date] = Query(default=None, description="First day, YYYY-MM-DD (Riyadh)"),
           date_to: Optional[date] = Query(default=None, description="Last day, inclusive")) -> Period:
    """Shared query params for the overview, lists and CSV exports. Both optional."""
    if date_from and date_to and date_from > date_to:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "date_from must be on or before date_to")
    if date_from and date_to and (date_to - date_from).days > MAX_RANGE_DAYS:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Date range is too long")
    return Period(date_from, date_to)


def _metric(numerator: int, denominator: int) -> Metric:
    value = round(100 * numerator / denominator, 1) if denominator else None
    return Metric(value=value, numerator=numerator, denominator=denominator)


def _count(session: Session, *conds) -> int:
    return session.exec(select(func.count()).select_from(ChatEvent).where(*conds)).one()


def _iso(dt: datetime) -> str:
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).isoformat()


def local_day(dt: datetime) -> date:
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).astimezone(RIYADH).date()


def faq_source_titles(session: Session) -> set[str]:
    titles = set()
    for title, title_en in session.exec(select(FaqItem.source_title, FaqItem.source_title_en)):
        titles.add(title)
        if title_en:
            titles.add(title_en)
    return titles


def _month_end(day: date) -> date:
    return day.replace(day=calendar.monthrange(day.year, day.month)[1])


def previous_period(first: date, last: date) -> tuple[date, date]:
    """The period to compare with. A period that starts on the 1st compares with the same days of
    the month before (a whole month with the whole month before: 1-17 Dec with 1-17 Nov, December
    with November). Any other period compares with the same number of days just before it."""
    if first.day == 1 and first.year == last.year and first.month == last.month:
        prev_first = (first - timedelta(days=1)).replace(day=1)
        if last == _month_end(last):
            return prev_first, _month_end(prev_first)
        return prev_first, min(prev_first + (last - first), _month_end(prev_first))
    days = (last - first).days + 1
    return first - timedelta(days=days), first - timedelta(days=1)


def _rates(session: Session, p: Period) -> dict:
    """The period's numbers that can be compared with another period."""
    in_range = p.where(ChatEvent.at)
    total = _count(session, *in_range)
    answered = _count(session, *in_range, ChatEvent.action.in_(["answer", "recommend"]))
    escalated = _count(session, *in_range, ChatEvent.action == "escalate")
    sourced = _count(session, *in_range, ChatEvent.action.in_(["answer", "recommend"]), ChatEvent.sourced == True)  # noqa: E712
    handed_off = _count(session, *in_range, ChatEvent.action == "escalate", ChatEvent.case_created == True)  # noqa: E712
    recommended = _count(session, *in_range, ChatEvent.action == "recommend")
    registered = _count(session, *in_range, ChatEvent.action == "recommend", ChatEvent.register_clicked == True)  # noqa: E712
    # Visitors' verdicts on the team's replies, rated in the period.
    rated = session.exec(select(SupportCase.rating).where(SupportCase.rating.is_not(None),
                                                          *p.where(SupportCase.rated_at))).all()
    return dict(questions=total, answered=_metric(answered, total), escalated=_metric(escalated, total),
                verified_answers=_metric(sourced, total), handoff_success=_metric(handed_off, escalated),
                register_after_recommend=_metric(registered, recommended),
                satisfaction=_metric(sum(r == "helpful" for r in rated), len(rated)), **_team(session, p))


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def _team(session: Session, p: Period) -> dict:
    """How the team handled requests in the period (app/lifecycle.py records how each one ended)."""
    closed_rows = session.exec(select(SupportCase.id, SupportCase.closed_reason)
                               .where(SupportCase.closed_at.is_not(None), *p.where(SupportCase.closed_at))).all()
    closed_by = {reason: 0 for reason in ("helpful", "auto", "staff", "legacy", "self_service")}
    for _, reason in closed_rows:
        closed_by[reason or "legacy"] = closed_by.get(reason or "legacy", 0) + 1
    helpful_ids = [cid for cid, reason in closed_rows if reason == "helpful"]
    followed_up = set(session.exec(select(CaseMessage.case_id).where(
        CaseMessage.case_id.in_(helpful_ids), CaseMessage.author == "member")).all()) if helpful_ids else set()
    recorded = len(closed_rows) - closed_by["legacy"]
    reopens = _count_messages(session, CaseMessage.reopened == True, *p.where(CaseMessage.created_at))  # noqa: E712

    first = session.exec(select(SupportCase.created_at, SupportCase.first_replied_at, SupportCase.rating)
                         .where(SupportCase.first_replied_at.is_not(None), *p.where(SupportCase.first_replied_at))).all()
    hours = [(_aware(r) - _aware(c)).total_seconds() / 3600 for c, r, _ in first]
    return dict(closed=len(closed_rows), closed_by=closed_by,
                first_contact_resolution=_metric(len(helpful_ids) - len(followed_up), recorded),
                on_time=_metric(sum(_aware(r) <= due_at(c) for c, r, _ in first), len(first)),
                reopened=_metric(reopens, len(closed_rows) + reopens),
                rated_share=_metric(sum(rating is not None for _, _, rating in first), len(first)),
                first_reply_hours=round(sum(hours) / len(hours), 1) if hours else None)


def _count_messages(session: Session, *conds) -> int:
    return session.exec(select(func.count()).select_from(CaseMessage).where(*conds)).one()


def build(session: Session, p: Period) -> Overview:
    last = p.last or today()
    first = p.first or last - timedelta(days=6)  # default: the last 7 days
    p = Period(first, last)
    rates = _rates(session, p)
    prev_first, prev_last = previous_period(first, last)
    previous = PreviousPeriod(date_from=prev_first.isoformat(), date_to=prev_last.isoformat(),
                              **_rates(session, Period(prev_first, prev_last)))
    demo = _count(session, *p.where(ChatEvent.at), ChatEvent.demo == True)  # noqa: E712
    t = today()
    questions_today = _count(session, *Period(t, t).where(ChatEvent.at))

    # 14-day chart ending on the last day of the period.
    chart = Period(last - timedelta(days=CHART_DAYS - 1), last)
    days = {last - timedelta(days=i): [0, 0, 0] for i in range(CHART_DAYS)}
    for at, action in session.exec(select(ChatEvent.at, ChatEvent.action).where(*chart.where(ChatEvent.at))):
        bucket = days.get(local_day(at))
        if bucket:
            bucket[0] += 1
            bucket[1] += action == "escalate"
            bucket[2] += action in ("answer", "recommend")
    daily = [DayCount(date=d.isoformat(), total=v[0], escalated=v[1], answered=v[2]) for d, v in sorted(days.items())]

    # Open requests are a "now" number: not limited by the period.
    # A follow-up restarts the expected reply time (awaiting_since).
    open_rows = session.exec(select(SupportCase.created_at, SupportCase.awaiting_since, SupportCase.status).where(
        SupportCase.status.in_([CaseStatus.new, CaseStatus.in_progress]))).all()
    overdue = sum(is_overdue(since or created, st) for created, since, st in open_rows)

    top = session.exec(select(UnansweredQuestion).where(
        UnansweredQuestion.resolved == False, *p.where(UnansweredQuestion.last_seen))  # noqa: E712
        .order_by(UnansweredQuestion.count.desc(), UnansweredQuestion.last_seen.desc()).limit(5)).all()
    recent = session.exec(select(SupportCase).where(*p.where(SupportCase.created_at))
                          .order_by(SupportCase.created_at.desc()).limit(5)).all()

    return Overview(
        date_from=first.isoformat(), date_to=last.isoformat(),
        questions_today=questions_today,
        open_cases=len(open_rows), overdue_cases=overdue, daily=daily,
        top_unanswered=[OverviewQuestion(id=q.id, question=q.question, count=q.count, last_seen=_iso(q.last_seen)) for q in top],
        recent_cases=[OverviewCase(id=c.id, reference=case_reference(c.id), created_at=_iso(c.created_at),
                                   category=c.category or "inquiry", status=c.status,
                                   overdue=is_overdue(c.awaiting_since or c.created_at, c.status)) for c in recent],
        demo_events=demo, previous=previous, auto_close_days=config.AUTO_CLOSE_DAYS, awaiting_requester=session.exec(
            select(func.count()).select_from(SupportCase).where(SupportCase.status == CaseStatus.replied)).one(),
        **rates)
