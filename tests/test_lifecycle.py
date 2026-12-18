"""How a request ends (app/lifecycle.py) and the team indicators on the overview."""
from datetime import datetime, timedelta, timezone

import pytest
from sqlmodel import Session

from app import cases, config, lifecycle
from app.db import CaseMessage, SupportCase, engine

from tests.test_follow_ups import STAFF, auth, follow_up, make_case, rate, reply, staff_case


@pytest.fixture(autouse=True)
def _fresh_limiter():
    cases.limiter.reset()
    yield
    cases.limiter.reset()


def set_status(client, case_id, value):
    r = client.patch(f"/api/support-cases/{case_id}", json={"status": value}, headers=STAFF)
    assert r.status_code == 200, r.text
    return r.json()


def shift(case_id, **fields):
    """Move a case's dates back in time."""
    with Session(engine) as s:
        row = s.get(SupportCase, case_id)
        for name, value in fields.items():
            setattr(row, name, value)
        s.add(row)
        s.commit()


# ---------- Closing ----------
def test_helpful_closes_the_request(client):
    case = make_case(client)
    reply(client, case["id"])
    data = rate(client, case, "helpful").json()
    assert data["status"] == "closed" and data["closed_reason"] == "helpful" and data["closed_at"]


def test_changing_to_not_helpful_reopens_a_request_closed_by_helpful(client):
    case = make_case(client)
    reply(client, case["id"])
    rate(client, case, "helpful")
    data = rate(client, case, "not_helpful").json()
    assert data["status"] == "replied" and data["closed_reason"] is None
    assert data["can_follow_up"] is True


def test_not_helpful_keeps_the_request_open(client):
    case = make_case(client)
    reply(client, case["id"])
    assert rate(client, case, "not_helpful").json()["status"] == "replied"


def test_a_follow_up_reopens_a_closed_request(client):
    case = make_case(client)
    reply(client, case["id"])
    rate(client, case, "helpful")
    r = follow_up(client, case)
    assert r.status_code == 200 and r.json()["status"] == "new" and r.json()["closed_reason"] is None
    with Session(engine) as s:
        [msg] = [m for m in s.query(CaseMessage).filter(CaseMessage.case_id == case["id"]) if m.author == "member"]
        assert msg.reopened is True


def test_a_follow_up_on_an_open_request_is_not_a_reopen(client):
    case = make_case(client)
    reply(client, case["id"])
    follow_up(client, case)
    with Session(engine) as s:
        assert all(not m.reopened for m in s.query(CaseMessage).filter(CaseMessage.case_id == case["id"]))


def test_staff_close_and_reopen(client):
    case = make_case(client)
    data = set_status(client, case["id"], "closed")
    assert data["closed_reason"] == "staff" and data["closed_at"]
    data = set_status(client, case["id"], "in_progress")
    assert data["closed_reason"] is None and data["closed_at"] is None


def test_a_new_reply_on_a_closed_request_makes_it_replied(client):
    case = make_case(client)
    reply(client, case["id"])
    set_status(client, case["id"], "closed")
    data = reply(client, case["id"], "إضافة من الفريق.")
    assert data["status"] == "replied" and data["closed_reason"] is None


def test_auto_close_after_the_set_days(client):
    old, fresh = make_case(client), make_case(client)
    reply(client, old["id"])
    reply(client, fresh["id"])
    shift(old["id"], replied_at=datetime.now(timezone.utc) - timedelta(days=config.AUTO_CLOSE_DAYS, minutes=1))
    listed = {c["id"]: c for c in client.get("/api/support-cases", headers=STAFF).json()}
    assert listed[old["id"]]["status"] == "closed" and listed[old["id"]]["closed_reason"] == "auto"
    assert listed[fresh["id"]]["status"] == "replied"


def test_auto_close_can_be_turned_off(client, monkeypatch):
    monkeypatch.setattr(config, "AUTO_CLOSE_DAYS", 0)
    case = make_case(client)
    reply(client, case["id"])
    shift(case["id"], replied_at=datetime.now(timezone.utc) - timedelta(days=30))
    with Session(engine) as s:
        assert lifecycle.auto_close(s) == 0
    assert staff_case(client, case["id"])["status"] == "replied"


def test_the_first_reply_time_never_moves(client):
    case = make_case(client)
    first = reply(client, case["id"])["first_replied_at"]
    assert reply(client, case["id"], "رد ثانٍ.")["first_replied_at"] == first


def test_case_list_accepts_several_statuses(client):
    new, replied, closed = make_case(client), make_case(client), make_case(client)
    reply(client, replied["id"])
    set_status(client, closed["id"], "closed")
    r = client.get("/api/support-cases?case_status=new&case_status=replied", headers=STAFF)
    assert {c["id"] for c in r.json()} == {new["id"], replied["id"]}


# ---------- Team indicators ----------
def test_team_indicators(client):
    now = datetime.now(timezone.utc)
    solved = make_case(client)            # first reply after 3 hours, closed by "أفادني", no follow-up
    reopened = make_case(client)          # closed, then reopened by a follow-up
    late = make_case(client)              # first reply long after the expected time, closed by the team
    waiting = make_case(client)           # replied, still waiting for the visitor
    for c in (solved, reopened, late, waiting):
        reply(client, c["id"])
    shift(solved["id"], created_at=now - timedelta(hours=3), first_replied_at=now)
    shift(late["id"], created_at=now - timedelta(days=6), first_replied_at=now)
    rate(client, solved, "helpful")
    rate(client, reopened, "helpful")
    follow_up(client, reopened)
    set_status(client, late["id"], "closed")

    o = client.get("/api/overview", headers=STAFF).json()
    assert o["closed"] == 2 and o["closed_by"] == {"helpful": 1, "auto": 0, "staff": 1, "legacy": 0, "self_service": 0}
    assert o["first_contact_resolution"] == {"value": 50.0, "numerator": 1, "denominator": 2}
    assert o["reopened"] == {"value": 33.3, "numerator": 1, "denominator": 3}
    assert o["on_time"]["denominator"] == 4 and o["on_time"]["numerator"] == 3
    assert o["rated_share"] == {"value": 50.0, "numerator": 2, "denominator": 4}
    assert o["awaiting_requester"] == 1
    assert o["first_reply_hours"] is not None and o["first_reply_hours"] > 30  # (3 h + 144 h + ~0 + ~0) / 4
    assert o["previous"]["closed"] == 0 and o["previous"]["first_reply_hours"] is None
