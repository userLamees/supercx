"""Notifications: the visitor is told the team replied, by email, or in the demo outbox."""
import pytest

from app import config, notify

STAFF = {"X-Support-Token": "test-token", "X-Staff-Name": "%D8%B3%D8%A7%D8%B1%D8%A9"}  # "سارة"
REPLY = "نعم، يمكن ذلك عبر صفحة العضويات."


def make_case(client, contact=None, language="ar"):
    body = {"question": "هل يمكن تقسيط رسوم العضوية؟", "language": language, "category": "inquiry"}
    body.update({"contact": contact} if contact else {"anonymous": True})
    r = client.post("/api/support-cases", json=body)
    assert r.status_code == 201, r.text
    return r.json()


def reply(client, case_id, text=REPLY):
    r = client.post(f"/api/support-cases/{case_id}/reply", json={"reply": text}, headers=STAFF)
    assert r.status_code == 200, r.text
    return r.json()


def notes(client, case_id):
    r = client.get(f"/api/support-cases/{case_id}/notifications", headers=STAFF)
    assert r.status_code == 200, r.text
    return r.json()


@pytest.fixture()
def providers(monkeypatch):
    """Pretend SMTP is configured and capture what would be sent."""
    sent = []
    monkeypatch.setattr(config, "SMTP_HOST", "smtp.example.com")
    monkeypatch.setattr(config, "SMTP_FROM", "noreply@example.com")
    monkeypatch.setitem(notify.SENDERS, "email",
                        lambda to, subject, body, html=None: sent.append(("email", to, subject, body, html)))
    return sent


# ---------- Demo outbox (no provider) ----------
def test_reply_without_provider_goes_to_the_demo_outbox(client):
    case = make_case(client, contact="member7@example.com")
    reply(client, case["id"])
    [n] = notes(client, case["id"])
    assert n["status"] == "simulated" and n["demo"] is True and n["channel"] == "email"
    assert n["recipient"] == "m***@example.com"  # masked for staff
    assert case["reference"] in n["subject"] and case["reference"] in n["body"]
    assert f"/?track={case['reference']}#requests" in n["body"]


def test_message_never_contains_the_reply_or_the_tracking_code(client):
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    [n] = notes(client, case["id"])
    assert n["channel"] == "email" and n["recipient"] == "s***@example.com"
    assert REPLY not in n["body"] and case["tracking_code"] not in n["body"]


def test_an_older_case_with_a_phone_contact_is_skipped(client):
    """Cases saved before WhatsApp was removed may hold a phone number: nothing is sent to it."""
    from sqlmodel import Session
    from app.db import SupportCase, engine
    case = make_case(client, contact="someone@example.com")
    with Session(engine) as s:
        row = s.get(SupportCase, case["id"])
        row.contact = "0551234567"
        s.add(row); s.commit()
    reply(client, case["id"])
    [n] = notes(client, case["id"])
    assert n["status"] == "skipped" and n["channel"] == "none" and n["error"] == "unsupported_contact"


def test_anonymous_case_is_skipped(client):
    case = make_case(client)
    reply(client, case["id"])
    [n] = notes(client, case["id"])
    assert n["status"] == "skipped" and n["error"] == "no_contact" and n["channel"] == "none"


def test_message_follows_the_case_language(client):
    case = make_case(client, contact="someone@example.com", language="en")
    reply(client, case["id"], "Yes, you can.")
    [n] = notes(client, case["id"])
    assert n["subject"].startswith("You have a new reply on your request")


def test_each_reply_sends_its_own_message(client):
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    reply(client, case["id"], "وللتوضيح: نعم.")
    kinds = [n["kind"] for n in notes(client, case["id"])]
    assert kinds == ["case.reply", "case.reply"]


def test_notifications_can_be_turned_off(client, monkeypatch):
    monkeypatch.setattr(config, "NOTIFY_ON_REPLY", False)
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    assert notes(client, case["id"]) == []
    r = client.post(f"/api/support-cases/{case['id']}/notify", headers=STAFF)
    assert r.status_code == 409


def test_public_base_url_is_used_in_the_link(client, monkeypatch):
    monkeypatch.setattr(config, "PUBLIC_BASE_URL", "https://supercx.example.org")
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    [n] = notes(client, case["id"])
    assert f"https://supercx.example.org/?track={case['reference']}#requests" in n["body"]


# ---------- Real providers ----------
def test_email_is_sent_when_smtp_is_configured(client, providers):
    case = make_case(client, contact="Member7@Example.com")
    reply(client, case["id"])
    [n] = notes(client, case["id"])
    assert n["status"] == "sent" and n["demo"] is False and n["sent_at"]
    [(channel, to, subject, body, html)] = providers
    assert (channel, to, subject) == ("email", "member7@example.com", n["subject"])
    # What was sent is the stored text plus the link's key; staff never see the key.
    key = link_key(body)
    assert key not in n["body"] and body.replace(f"?key={key}", "") == n["body"]
    assert f"?key={key}" in html and case["reference"] in html


def test_failed_send_keeps_the_reply_and_can_be_sent_again(client, providers, monkeypatch):
    def boom(*a):
        raise ConnectionError("smtp down")
    monkeypatch.setitem(notify.SENDERS, "email", boom)
    case = make_case(client, contact="someone@example.com")
    saved = reply(client, case["id"])
    assert saved["status"] == "replied" and saved["reply"] == REPLY  # the reply is not undone
    [n] = notes(client, case["id"])
    assert n["status"] == "failed" and n["error"] == "ConnectionError" and n["attempts"] == 1

    monkeypatch.setitem(notify.SENDERS, "email", lambda to, subject, body, html=None: providers.append(to))
    r = client.post(f"/api/support-cases/{case['id']}/notify", headers=STAFF)
    assert r.status_code == 200
    [n] = notes(client, case["id"])  # same row retried, not a duplicate
    assert n["status"] == "sent" and n["attempts"] == 2
    log = client.get(f"/api/audit-log?target_id={case['id']}", headers=STAFF).json()
    assert any(e["action"] == "case.notify" for e in log)


# ---------- Access ----------
def test_staff_endpoints_need_the_token(client):
    case = make_case(client, contact="someone@example.com")
    assert client.get(f"/api/support-cases/{case['id']}/notifications").status_code == 401
    assert client.post(f"/api/support-cases/{case['id']}/notify").status_code == 401


def test_resend_needs_a_reply_first(client):
    case = make_case(client, contact="someone@example.com")
    assert client.post(f"/api/support-cases/{case['id']}/notify", headers=STAFF).status_code == 409
    assert client.get("/api/support-cases/nope/notifications", headers=STAFF).status_code == 404


# ---------- Helpers ----------
@pytest.mark.parametrize("contact,expected", [
    ("a@b.co", ("email", "a@b.co")), ("+966 55 123 4567", ("none", None)),
    ("٠٥٥١٢٣٤٥٦٧", ("none", None)), ("", ("none", None)), ("12345", ("none", None)),
])
def test_route(contact, expected):
    assert notify.route(contact) == expected


# ---------- Demo data ----------
def test_seed_adds_simulated_notifications_for_demo_replies(client):
    from sqlmodel import Session, select
    from app.db import Notification, SupportCase, engine
    from app.seed_demo import seed_activity
    for _ in range(2):  # running it again replaces, never duplicates
        with Session(engine) as s:
            seed_activity(s)
            s.commit()
    with Session(engine) as s:
        replied = s.exec(select(SupportCase).where(SupportCase.demo == True, SupportCase.reply != None)).all()  # noqa: E711,E712
        rows = s.exec(select(Notification)).all()
        assert replied and len(rows) == len(replied)
        ids = {c.id for c in replied}
        assert all(n.case_id in ids for n in rows)
        with_contact = [n for n in rows if n.channel == "email"]
        assert with_contact and all(n.status == "simulated" and n.demo for n in with_contact)
        assert all(n.status == "skipped" for n in rows if n.channel == "none")


# ---------- The email's button opens the request without the tracking code ----------
def link_key(text):
    return text.split("#requests?key=", 1)[1].split()[0].split('"')[0]


def test_the_email_link_opens_the_request_directly(client, providers):
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    [(_, _, _, body, html)] = providers
    key = link_key(body)
    r = client.post("/api/track", json={"reference": case["reference"], "code": key})
    assert r.status_code == 200 and r.json()["reply"] == REPLY
    # The visitor can rate from the link too (the key works wherever the tracking code does).
    r = client.post("/api/track/rate", json={"reference": case["reference"], "code": key, "rating": "helpful"})
    assert r.status_code == 200 and r.json()["rating"] == "helpful"


def test_the_email_never_contains_the_reply_or_the_tracking_code(client, providers):
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    [(_, _, _, body, html)] = providers
    for text in (body, html):
        assert REPLY not in text and case["tracking_code"] not in text
        assert "هل يمكن تقسيط" not in text  # nor the request itself


def test_a_link_key_opens_only_its_own_request(client, providers):
    first = make_case(client, contact="someone@example.com")
    other = make_case(client, contact="someone@example.com")
    reply(client, first["id"])
    key = link_key(providers[0][3])
    r = client.post("/api/track", json={"reference": other["reference"], "code": key})
    assert r.status_code == 404


def test_an_old_link_stops_working(client, providers):
    from datetime import timedelta
    from sqlmodel import Session, select
    from app.db import Notification, engine
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    key = link_key(providers[0][3])
    with Session(engine) as s:
        note = s.exec(select(Notification).where(Notification.case_id == case["id"])).one()
        note.sent_at = note.sent_at - timedelta(days=31)
        s.add(note)
        s.commit()
    r = client.post("/api/track", json={"reference": case["reference"], "code": key})
    assert r.status_code == 404


def test_every_reply_email_has_its_own_working_link(client, providers):
    case = make_case(client, contact="someone@example.com")
    reply(client, case["id"])
    reply(client, case["id"], "وللتوضيح: نعم.")
    keys = [link_key(sent[3]) for sent in providers]
    assert len(set(keys)) == 2
    for key in keys:
        assert client.post("/api/track", json={"reference": case["reference"], "code": key}).status_code == 200
