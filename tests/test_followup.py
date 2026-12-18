"""While a request waits: received email, due-soon in the team email, late email, admins' escalation,
and approved answers suggested in «طلباتي» (closing the request if one answers it)."""
from datetime import datetime, timedelta, timezone

import pytest
from sqlmodel import Session, select

from app import config, digest, followup, notify, staff
from app.db import Notification, StaffDigest, StaffUser, SupportCase, engine

STAFF = {"X-Support-Token": "test-token", "X-Staff-Name": "%D8%B3%D8%A7%D8%B1%D8%A9"}
SUNDAY_10AM = datetime(2026, 12, 13, 7, 0, tzinfo=timezone.utc)  # Riyadh


@pytest.fixture()
def mail(monkeypatch):
    sent = []
    monkeypatch.setattr(config, "FOLLOW_UP_EMAILS", True)
    monkeypatch.setattr(config, "SMTP_HOST", "smtp.example.com")
    monkeypatch.setattr(config, "SMTP_FROM", "noreply@example.com")
    monkeypatch.setattr(config, "PUBLIC_BASE_URL", "https://supercx.example.org")
    monkeypatch.setattr(config, "TEAM_ALERT_EMAIL", "team@example.org")
    monkeypatch.setitem(notify.SENDERS, "email", lambda to, subject, body, html=None: sent.append((to, subject, body, html)))
    monkeypatch.setattr(digest.mailer, "send", lambda to, subject, text, html=None: sent.append((to, subject, text, html)))
    return sent


def make_case(client, contact="member@example.com", question="هل يمكن تقسيط رسوم العضوية؟"):
    body = {"question": question, "language": "ar", "category": "inquiry"}
    body.update({"contact": contact} if contact else {"anonymous": True})
    r = client.post("/api/support-cases", json=body)
    assert r.status_code == 201, r.text
    return r.json()


def age(case_id, **delta):
    with Session(engine) as s:
        row = s.get(SupportCase, case_id)
        row.created_at = SUNDAY_10AM - timedelta(**delta)
        s.add(row); s.commit()


def kinds(case_id):
    with Session(engine) as s:
        return sorted(n.kind for n in s.exec(select(Notification).where(Notification.case_id == case_id)))


def auth(case):
    return {"reference": case["reference"], "code": case["tracking_code"]}


# ---------- received ----------
def test_received_email_on_a_new_request_with_an_email(client, mail):
    case = make_case(client)
    assert kinds(case["id"]) == ["case.received"]
    to, subject, body, html = mail[0]
    assert to == "member@example.com" and case["reference"] in subject and "استلمنا" in subject
    assert "خلال يومي عمل" in body and "تقسيط" not in body + html  # never the request text
    assert kinds(make_case(client, contact=None)["id"]) == []  # anonymous: nobody to tell


def test_follow_up_emails_can_be_turned_off(client, mail, monkeypatch):
    monkeypatch.setattr(config, "FOLLOW_UP_EMAILS", False)
    case = make_case(client)
    age(case["id"], days=10)
    assert followup.send_late(SUNDAY_10AM) == 0 and kinds(case["id"]) == []


# ---------- late ----------
def test_late_email_once_per_wait_and_its_button_opens_the_request(client, mail):
    case = make_case(client)
    fresh = make_case(client)
    age(case["id"], days=10)
    age(fresh["id"], hours=1)
    mail.clear()
    assert followup.send_late(SUNDAY_10AM) == 1
    assert followup.send_late(SUNDAY_10AM + timedelta(minutes=10)) == 0  # once
    to, subject, body, html = mail[0]
    assert "ما زال عندنا" in subject and "افتح طلبك" in html and "تقسيط" not in body
    link = body.split("\n")[-3] if "key=" not in body else [line for line in body.split("\n") if "key=" in line][0]
    key = link.split("key=")[1].strip()
    assert client.post("/api/track", json={"reference": case["reference"], "code": key}).status_code == 200
    assert "case.late" not in kinds(fresh["id"])


def test_late_email_waits_for_the_day_and_skips_answered_and_demo(client, mail):
    late, answered, demo = make_case(client), make_case(client), make_case(client)
    for c in (late, answered, demo):
        age(c["id"], days=10)
    client.post(f"/api/support-cases/{answered['id']}/reply", json={"reply": "تم."}, headers=STAFF)
    with Session(engine) as s:
        row = s.get(SupportCase, demo["id"]); row.demo = True; s.add(row); s.commit()
    night = SUNDAY_10AM + timedelta(hours=13)  # 23:00 Riyadh
    assert followup.send_late(night) == 0
    assert followup.send_late(SUNDAY_10AM) == 1 and "case.late" in kinds(late["id"])


def test_a_follow_up_starts_a_new_wait_and_a_new_late_email(client, mail):
    case = make_case(client)
    age(case["id"], days=20)
    client.post(f"/api/support-cases/{case['id']}/reply", json={"reply": "تم."}, headers=STAFF)
    assert followup.send_late(SUNDAY_10AM) == 0
    client.post("/api/track/follow-up", json={**auth(case), "text": "ما زلت أحتاج مساعدة"})
    with Session(engine) as s:
        row = s.get(SupportCase, case["id"]); row.awaiting_since = SUNDAY_10AM - timedelta(days=10); s.add(row); s.commit()
    assert followup.send_late(SUNDAY_10AM) == 1


# ---------- team: due soon, and the admins' escalation ----------
def test_team_email_lists_requests_due_soon(client, mail):
    soon = make_case(client, contact=None)
    with Session(engine) as s:  # sent Thursday 10:00: due Monday... seen Sunday morning, due within a business day
        row = s.get(SupportCase, soon["id"]); row.created_at = SUNDAY_10AM - timedelta(days=3, hours=1); s.add(row); s.commit()
    assert followup.due_soon(Session(engine), SUNDAY_10AM)
    row = digest.run_once(SUNDAY_10AM)
    assert row.status == "sent" and row.cases == 0
    to, subject, text, html = mail[-1]
    assert to == "team@example.org" and "تستحق" in subject and soon["reference"] in text + html


def test_admins_get_the_escalation_once_a_day(client, mail):
    with Session(engine) as s:
        s.add(StaffUser(email="boss@example.org", name="المدير", role="admin", password_hash=staff.hash_password("Boss-pass-123")))
        s.add(StaffUser(email="old@example.org", name="سابق", role="admin", active=False))
        s.commit()
    late = make_case(client, contact=None)
    recent = make_case(client, contact=None)
    age(late["id"], days=12)
    age(recent["id"], days=3)  # late, but by less than ESCALATE_AFTER_DAYS
    row = followup.escalate_once(SUNDAY_10AM)
    assert row.status == "sent" and row.cases == 1
    to, subject, text, html = [m for m in mail if m[0] == "boss@example.org"][0]
    assert "تصعيد" in subject and late["reference"] in text and recent["reference"] not in text
    assert not [m for m in mail if m[0] == "old@example.org"]
    assert followup.escalate_once(SUNDAY_10AM + timedelta(hours=2)) is None  # once a day
    with Session(engine) as s:
        assert all(not d.key.startswith("escalation-") for d in digest.recent(s))  # not in the team email history
        assert s.exec(select(StaffDigest).where(StaffDigest.key.startswith("escalation-"))).one()


# ---------- «طلباتي»: suggestions and closing ----------
def test_waiting_request_gets_approved_answers_and_can_close_itself(client):
    item = client.get("/api/faq").json()[0]["items"][0]
    case = make_case(client, contact=None, question=item["question"]["ar"] + " من فضلكم")
    found = client.post("/api/track/suggestions", json=auth(case)).json()["items"]
    assert found and found[0]["id"] == item["id"] and found[0]["answer"] == item["answer"]["ar"]
    r = client.post("/api/track/resolve", json=auth(case))
    assert r.status_code == 200 and r.json()["status"] == "closed" and r.json()["closed_reason"] == "self_service"
    assert client.post("/api/track/suggestions", json=auth(case)).json()["items"] == []
    assert client.post("/api/track/resolve", json=auth(case)).status_code == 409
    o = client.get("/api/overview", headers=STAFF).json()
    assert o["closed_by"]["self_service"] == 1


def test_suggestions_skip_entries_waiting_for_review_and_unrelated_questions(client):
    from app.db import FaqItem
    item = client.get("/api/faq").json()[0]["items"][0]
    with Session(engine) as s:
        row = s.get(FaqItem, item["id"]); row.pending_review = True; s.add(row); s.commit()
    case = make_case(client, contact=None, question=item["question"]["ar"])
    ids = [i["id"] for i in client.post("/api/track/suggestions", json=auth(case)).json()["items"]]
    assert item["id"] not in ids
    other = make_case(client, contact=None, question="طقس الرياض غدا")
    assert client.post("/api/track/suggestions", json=auth(other)).json()["items"] == []


def test_suggestions_need_the_tracking_code(client):
    case = make_case(client, contact=None)
    assert client.post("/api/track/suggestions", json={"reference": case["reference"], "code": "AAAA-BBBB"}).status_code == 404
    assert client.post("/api/track/resolve", json={"reference": case["reference"], "code": "AAAA-BBBB"}).status_code == 404
