"""Email sending: Brevo's HTTPS API when BREVO_API_KEY is set, SMTP otherwise, simulation without either."""
import logging

import httpx
import pytest

from app import config, mailer, notify, otp
from app.integrations import case_sync


@pytest.fixture
def no_email(monkeypatch):
    for name in ("BREVO_API_KEY", "MAIL_FROM", "SMTP_HOST", "SMTP_FROM"):
        monkeypatch.setattr(config, name, "")


@pytest.fixture
def brevo(monkeypatch, no_email):
    """Brevo configured; captures the API calls instead of sending."""
    monkeypatch.setattr(config, "BREVO_API_KEY", "xkeysib-test")
    monkeypatch.setattr(config, "MAIL_FROM", "noreply@example.org")
    monkeypatch.setattr(config, "MAIL_FROM_NAME", "جمعية تجربة العميل")
    calls = []

    def fake_post(url, **kwargs):
        calls.append({"url": url, **kwargs})
        return httpx.Response(201, json={"messageId": "<1@brevo>"}, request=httpx.Request("POST", url))

    monkeypatch.setattr(mailer.httpx, "post", fake_post)
    return calls


def test_nothing_configured_means_unavailable(no_email):
    assert mailer.provider() == "" and not otp.email_configured()
    assert otp.channels() == {"email": False}


def test_smtp_is_used_without_a_brevo_key(monkeypatch, no_email):
    monkeypatch.setattr(config, "SMTP_HOST", "smtp.example.org")
    monkeypatch.setattr(config, "SMTP_FROM", "noreply@example.org")
    assert mailer.provider() == "smtp" and otp.email_configured()


def test_brevo_key_needs_a_sender(monkeypatch, no_email):
    monkeypatch.setattr(config, "BREVO_API_KEY", "xkeysib-test")
    assert mailer.provider() == ""
    monkeypatch.setattr(config, "SMTP_FROM", "noreply@example.org")  # the SMTP sender also counts
    assert mailer.provider() == "brevo"


def test_brevo_request(brevo):
    mailer.send("member@example.com", "Subject", "Body text")
    (call,) = brevo
    assert call["url"] == "https://api.brevo.com/v3/smtp/email"
    assert call["headers"]["api-key"] == "xkeysib-test"
    assert call["json"] == {"sender": {"name": "جمعية تجربة العميل", "email": "noreply@example.org"},
                            "to": [{"email": "member@example.com"}], "subject": "Subject", "textContent": "Body text"}


def test_brevo_wins_over_smtp(monkeypatch, brevo):
    monkeypatch.setattr(config, "SMTP_HOST", "smtp.example.org")
    monkeypatch.setattr(mailer.smtplib, "SMTP", lambda *a, **k: pytest.fail("SMTP must not be used"))
    mailer.send("member@example.com", "S", "B")
    assert len(brevo) == 1


def test_brevo_error_is_raised_and_logged(monkeypatch, brevo, caplog):
    def refuse(url, **kwargs):
        return httpx.Response(400, json={"code": "invalid_parameter", "message": "Sender is not valid"},
                              request=httpx.Request("POST", url))

    monkeypatch.setattr(mailer.httpx, "post", refuse)
    with caplog.at_level(logging.WARNING), pytest.raises(httpx.HTTPStatusError):
        mailer.send("member@example.com", "S", "B")
    assert "Sender is not valid" in caplog.text and "xkeysib" not in caplog.text


def test_verification_code_goes_through_brevo(brevo):
    otp.send_email("member@example.com", "4821", "ar")
    assert "4821" in brevo[0]["json"]["textContent"]


def test_reply_notification_and_team_inbox_go_through_brevo(monkeypatch, brevo):
    notify.send_email("member@example.com", "رد على طلبك", "نص الرد")
    monkeypatch.setattr(config, "CASE_EMAIL_TO", "team@example.org")
    case_sync.send_email("طلب جديد", "نص الطلب")
    assert [c["json"]["to"][0]["email"] for c in brevo] == ["member@example.com", "team@example.org"]
