"""The email the team receives for a request: readable Arabic, escaped, with a link to the case."""
from app import config, mailer
from app.integrations import team_email

DATA = {"event": "case.created", "case": {
    "id": "a1a8f0c2-0000", "reference": "CX-A1A8F0", "category": "inquiry", "status": "new", "language": "ar",
    "question": "<b>مشكلة</b> في الدفع", "summary": None, "contact": "member@example.com",
    "created_at": "2026-12-12T10:34:35.795358+00:00", "due_at": "2026-12-14T10:34:35+00:00"}}


def test_dates_are_arabic_in_riyadh_time():
    assert team_email.arabic_date("2026-12-12T10:34:35.795358+00:00") == "12 ديسمبر 2026، 1:34 م"
    assert team_email.arabic_date("2026-12-12T03:05:00+00:00") == "12 ديسمبر 2026، 6:05 ص"
    assert team_email.arabic_date("2026-12-14T10:34:35+00:00", with_time=False) == "14 ديسمبر 2026"
    assert team_email.arabic_date(None) == "—"


def test_text_and_html(monkeypatch):
    monkeypatch.setattr(config, "PUBLIC_BASE_URL", "https://supercx.replit.app")
    subject, text, html = team_email.build(DATA)
    assert subject == "طلب جديد CX-A1A8F0 · استفسار"
    assert "لغة المحادثة: العربية" in text and "T10:34" not in text and "اللغة: ar" not in text
    assert "https://supercx.replit.app/support#cases?case=a1a8f0c2-0000" in text
    assert 'dir="rtl"' in html and "mailto:member@example.com" in html
    assert "/static/brand/cxa-logo-indigo-email.png" in html
    assert "<b>مشكلة</b>" not in html and "&lt;b&gt;مشكلة&lt;/b&gt;" in html  # request text is escaped


def test_no_public_address_means_no_link_or_logo(monkeypatch):
    monkeypatch.setattr(config, "PUBLIC_BASE_URL", "")
    _, text, html = team_email.build(DATA)
    assert "/support#cases" not in text and "/support#cases" not in html and "<img" not in html


def test_reply_event_includes_the_reply():
    data = {"event": "case.replied", "case": {**DATA["case"], "status": "replied", "reply": "تم حل المشكلة"}}
    subject, text, html = team_email.build(data)
    assert subject.startswith("تم الرد على طلب") and "رد الفريق" in text and "تم حل المشكلة" in html


def test_brevo_gets_html_and_text(monkeypatch):
    import httpx
    monkeypatch.setattr(config, "BREVO_API_KEY", "xkeysib-test")
    monkeypatch.setattr(config, "MAIL_FROM", "noreply@example.org")
    sent = []
    monkeypatch.setattr(mailer.httpx, "post", lambda url, **kw: sent.append(kw["json"]) or
                        httpx.Response(201, json={}, request=httpx.Request("POST", url)))
    mailer.send("team@example.org", "S", "text", "<p>html</p>")
    assert sent[0]["textContent"] == "text" and sent[0]["htmlContent"] == "<p>html</p>"
