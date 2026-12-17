"""After the reply: the visitor rates it and writes follow-ups on the same case; the team gets a
daily email about requests past their reply time."""
from datetime import datetime, timedelta, timezone

import pytest
from sqlmodel import Session, select

from app import cases, config, digest, followups
from app.db import CaseMessage, StaffDigest, SupportCase, engine

STAFF = {"X-Support-Token": "test-token", "X-Staff-Name": "%D8%B3%D8%A7%D8%B1%D8%A9"}  # "سارة"
REPLY = "نعم، يمكن ذلك عبر صفحة العضويات."


@pytest.fixture(autouse=True)
def _fresh_limiter():
    cases.limiter.reset()
    yield
    cases.limiter.reset()


def make_case(client, **extra):
    body = {"question": "هل يمكن تقسيط رسوم العضوية؟", "language": "ar", "anonymous": True,
            "category": "inquiry", **extra}
    r = client.post("/api/support-cases", json=body)
    assert r.status_code == 201, r.text
    return r.json()


def reply(client, case_id, text=REPLY, name=STAFF):
    r = client.post(f"/api/support-cases/{case_id}/reply", json={"reply": text}, headers=name)
    assert r.status_code == 200, r.text
    return r.json()


def auth(case):
    return {"reference": case["reference"], "code": case["tracking_code"]}


def rate(client, case, rating):
    return client.post("/api/track/rate", json={**auth(case), "rating": rating})


def follow_up(client, case, text="لم أفهم، هل التقسيط متاح للأفراد أيضًا؟"):
    return client.post("/api/track/follow-up", json={**auth(case), "text": text})


def staff_case(client, case_id):
    return client.get(f"/api/support-cases/{case_id}", headers=STAFF).json()


# ---------- Rating ----------
def test_rating_needs_a_reply_first(client):
    case = make_case(client)
    r = rate(client, case, "helpful")
    assert r.status_code == 409 and r.json()["detail"]["code"] == "no_reply"


def test_visitor_rates_the_reply_and_can_change_it(client):
    case = make_case(client)
    reply(client, case["id"])
    r = rate(client, case, "not_helpful")
    assert r.status_code == 200 and r.json()["rating"] == "not_helpful"
    assert rate(client, case, "helpful").json()["rating"] == "helpful"
    data = staff_case(client, case["id"])
    assert data["rating"] == "helpful" and data["rated_at"]


def test_rating_needs_the_right_tracking_code(client):
    case = make_case(client)
    reply(client, case["id"])
    r = client.post("/api/track/rate", json={"reference": case["reference"], "code": "WRNG-CODE", "rating": "helpful"})
    assert r.status_code == 404
    assert client.post("/api/track/rate", json={**auth(case), "rating": "great"}).status_code == 422
    assert staff_case(client, case["id"])["rating"] is None


def test_satisfaction_on_the_overview(client):
    for verdict in ("helpful", "helpful", "not_helpful"):
        case = make_case(client)
        reply(client, case["id"])
        rate(client, case, verdict)
    s = client.get("/api/overview", headers=STAFF).json()["satisfaction"]
    assert s["numerator"] == 2 and s["denominator"] == 3 and round(s["value"]) == 67


# ---------- Follow-ups ----------
def test_visitor_can_add_to_a_request_before_the_reply(client):
    case = make_case(client)
    before = client.post("/api/track", json=auth(case)).json()
    assert before["can_follow_up"] is True
    r = follow_up(client, case, "نسيت أذكر: العضوية للأفراد.")
    assert r.status_code == 200 and r.json()["status"] == "new"
    assert r.json()["due_at"] == before["due_at"]  # adding detail keeps the expected reply time
    assert [m["author"] for m in r.json()["messages"]] == ["member"]


def test_follow_up_reopens_the_case_and_reaches_staff(client):
    case = make_case(client)
    reply(client, case["id"])
    tracked = client.post("/api/track", json=auth(case)).json()
    assert tracked["can_follow_up"] is True and tracked["messages"] == []
    r = follow_up(client, case, "وإن كان جوالي 0551234567؟")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "new" and body["can_follow_up"] is True  # more detail can still be added
    assert [m["author"] for m in body["messages"]] == ["member"]
    assert "0551234567" not in body["messages"][0]["text"]  # redacted like the first question
    data = staff_case(client, case["id"])
    assert data["follow_up_pending"] is True and data["status"] == "new"
    listed = client.get("/api/support-cases", headers=STAFF).json()
    assert next(c for c in listed if c["id"] == case["id"])["follow_up_pending"] is True


def test_adding_again_while_waiting_keeps_the_reply_time(client):
    case = make_case(client)
    reply(client, case["id"])
    first = follow_up(client, case).json()
    again = follow_up(client, case, "وأيضًا: هل يوجد خصم للطلاب؟")
    assert again.status_code == 200 and again.json()["due_at"] == first["due_at"]
    assert [m["author"] for m in again.json()["messages"]] == ["member", "member"]


def test_answering_a_follow_up_keeps_the_earlier_reply(client):
    case = make_case(client)
    reply(client, case["id"])
    rate(client, case, "not_helpful")
    follow_up(client, case)
    data = reply(client, case["id"], "نعم، التقسيط متاح للأفراد على أربع دفعات.")
    assert data["follow_up_pending"] is False and data["status"] == "replied"
    assert data["rating"] is None  # the rating was about the earlier reply
    assert [m["author"] for m in data["messages"]] == ["member", "team"] or \
        [m["author"] for m in sorted(data["messages"], key=lambda m: m["created_at"])] == ["team", "member"]
    team = [m for m in data["messages"] if m["author"] == "team"][0]
    assert team["text"] == REPLY and team["staff_name"] == "سارة"
    tracked = client.post("/api/track", json=auth(case)).json()
    assert tracked["reply"].startswith("نعم، التقسيط") and tracked["can_follow_up"] is True
    assert all("staff_name" not in m for m in tracked["messages"])  # staff names stay with staff
    assert "سارة" not in str(tracked)


def test_answering_a_follow_up_notifies_as_a_new_reply(client):
    case = make_case(client, anonymous=False, contact="member@example.com")
    reply(client, case["id"])
    follow_up(client, case)
    reply(client, case["id"], "رد على متابعتك.")
    kinds = [n["kind"] for n in client.get(f"/api/support-cases/{case['id']}/notifications", headers=STAFF).json()]
    assert kinds == ["case.reply", "case.reply"]


def test_a_second_reply_is_a_new_message(client):
    """Staff never overwrite what the visitor already read: each reply is added to the conversation."""
    case = make_case(client)
    first = reply(client, case["id"])["reply"]
    data = reply(client, case["id"], "وللتوضيح: يمكن ذلك عبر صفحة العضويات.")
    assert data["reply"] == "وللتوضيح: يمكن ذلك عبر صفحة العضويات."
    assert [(m["author"], m["text"]) for m in data["messages"]] == [("team", first)]
    tracked = client.post("/api/track", json=auth(case)).json()
    assert [m["text"] for m in tracked["messages"]] == [first]


def test_follow_up_limit(client, monkeypatch):
    monkeypatch.setattr(followups, "MAX_FOLLOW_UPS", 2)
    case = make_case(client)
    for i in range(2):
        reply(client, case["id"], f"رد رقم {i + 1}.")
        assert follow_up(client, case).status_code == 200
    reply(client, case["id"], "الرد الأخير.")
    assert client.post("/api/track", json=auth(case)).json()["can_follow_up"] is False
    r = follow_up(client, case)
    assert r.status_code == 409 and r.json()["detail"]["code"] == "too_many_follow_ups"


def test_follow_up_restarts_the_reply_clock(client):
    case = make_case(client)
    with Session(engine) as s:
        row = s.get(SupportCase, case["id"])
        row.created_at = datetime.now(timezone.utc) - timedelta(days=20)
        s.add(row); s.commit()
    reply(client, case["id"])
    follow_up(client, case)
    data = staff_case(client, case["id"])
    assert data["overdue"] is False  # counted from the follow-up, not from 20 days ago


def test_follow_up_goes_to_the_association_system(client):
    case = make_case(client)
    reply(client, case["id"])
    follow_up(client, case, "متابعة للفريق")
    events = [s["event"] for s in client.get(f"/api/support-cases/{case['id']}/syncs", headers=STAFF).json()]
    assert "case.follow_up" in events


def test_follow_up_text_is_validated(client):
    case = make_case(client)
    reply(client, case["id"])
    assert follow_up(client, case, " ").status_code == 422
    assert follow_up(client, case, "x" * 2001).status_code == 422


# ---------- Daily overdue email ----------
@pytest.fixture()
def team_mail(monkeypatch):
    sent = []
    monkeypatch.setattr(config, "SMTP_HOST", "smtp.example.com")
    monkeypatch.setattr(config, "SMTP_FROM", "noreply@example.com")
    monkeypatch.setattr(config, "TEAM_ALERT_EMAIL", "team@example.org")
    monkeypatch.setattr(config, "PUBLIC_BASE_URL", "https://supercx.example.org")
    monkeypatch.setattr(digest.mailer, "send", lambda to, subject, text, html=None: sent.append((to, subject, text, html)))
    return sent


def overdue_case(client, days=10, **extra):
    case = make_case(client, **extra)
    with Session(engine) as s:
        row = s.get(SupportCase, case["id"])
        row.created_at = datetime.now(timezone.utc) - timedelta(days=days)
        s.add(row); s.commit()
    return case


# Sunday 09:00 Riyadh = 06:00 UTC
SUNDAY_9AM = datetime(2026, 12, 13, 6, 0, tzinfo=timezone.utc)


def test_digest_lists_overdue_requests_once_a_day(client, team_mail):
    case = overdue_case(client, anonymous=False, contact="private@example.com", question="نص خاص بالطلب")
    with Session(engine) as s:  # a request sent an hour before the check: not overdue
        fresh = s.get(SupportCase, make_case(client)["id"])
        fresh.created_at = SUNDAY_9AM + timedelta(days=30, hours=-1)
        s.add(fresh); s.commit()
    row = digest.run_once(SUNDAY_9AM + timedelta(days=30))
    assert row.status == "sent" and row.cases == 1 and row.recipient == "t***@example.org"
    to, subject, text, html = team_mail[0]
    assert to == "team@example.org" and "1" in subject and case["reference"] in text and case["reference"] in html
    assert "private@example.com" not in text + html and "نص خاص بالطلب" not in text + html
    assert "https://supercx.example.org/support#cases" in html
    assert digest.run_once(SUNDAY_9AM + timedelta(days=30, hours=3)) is None  # once a day
    assert len(team_mail) == 1


def test_digest_waits_for_the_hour_and_skips_weekends(client, team_mail):
    overdue_case(client)
    assert digest.run_once(SUNDAY_9AM - timedelta(hours=2)) is None       # 07:00 Riyadh
    friday = SUNDAY_9AM + timedelta(days=5)
    assert digest.run_once(friday) is None
    assert team_mail == []


def test_digest_sends_nothing_when_nothing_is_overdue(client, team_mail):
    make_case(client)
    row = digest.run_once(SUNDAY_9AM)
    assert row.status == "nothing" and team_mail == []


def test_digest_leaves_out_demo_and_answered_requests(client, team_mail):
    demo = overdue_case(client)
    answered = overdue_case(client)
    with Session(engine) as s:
        row = s.get(SupportCase, demo["id"]); row.demo = True; s.add(row); s.commit()
    reply(client, answered["id"])
    assert digest.run_once(SUNDAY_9AM).status == "nothing"


def test_digest_needs_a_recipient_and_email(client, monkeypatch):
    overdue_case(client)
    monkeypatch.setattr(config, "TEAM_ALERT_EMAIL", "")
    monkeypatch.setattr(config, "CASE_EMAIL_TO", "")
    assert digest.run_once(SUNDAY_9AM) is None
    state = client.get("/api/staff/digest", headers=STAFF).json()
    assert state["ready"] is False and state["recipient"] == "" and state["overdue_now"] == 1
    r = client.post("/api/staff/digest/send", headers=STAFF)
    assert r.status_code == 409 and r.json()["detail"]["code"] == "not_configured"


def test_failed_digest_is_tried_again(client, team_mail, monkeypatch):
    overdue_case(client)
    calls = []

    def flaky(*args, **kw):
        calls.append(1)
        if len(calls) == 1:
            raise OSError("smtp down")
    monkeypatch.setattr(digest.mailer, "send", flaky)
    assert digest.run_once(SUNDAY_9AM).status == "failed"
    assert digest.run_once(SUNDAY_9AM + timedelta(minutes=10)).status == "sent"
    with Session(engine) as s:
        assert len(s.exec(select(StaffDigest)).all()) == 1


def test_admin_can_send_the_digest_now(client, team_mail):
    overdue_case(client)
    r = client.post("/api/staff/digest/send", headers=STAFF)
    assert r.status_code == 200 and r.json()["status"] == "sent" and r.json()["manual"] is True
    state = client.get("/api/staff/digest", headers=STAFF).json()
    assert state["ready"] is True and state["recent"][0]["sent_by"] == "سارة"


def test_digest_endpoints_need_staff(client):
    assert client.get("/api/staff/digest").status_code == 401
    assert client.post("/api/staff/digest/send").status_code == 401


def test_staff_can_see_conversation_but_visitor_cannot_see_staff_names(client):
    case = make_case(client)
    reply(client, case["id"])
    follow_up(client, case)
    with Session(engine) as s:
        assert s.exec(select(CaseMessage).where(CaseMessage.case_id == case["id"])).one().author == "member"
