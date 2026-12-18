"""Fixes from the December 2026 audit: no duplicate cases on retry, per-address limits,
and the rule-based fallback (used whenever the AI is unavailable)."""
from app import cases


def _case(client, **extra):
    body = {"question": "سؤال للفريق", "language": "ar", "anonymous": True, **extra}
    return client.post("/api/support-cases", json=body)


def test_retry_with_same_client_ref_returns_the_same_case(client):
    first = _case(client, client_ref="ref-abcdef12")
    again = _case(client, client_ref="ref-abcdef12")
    assert first.status_code == 201 and again.status_code == 201
    assert again.json()["reference"] == first.json()["reference"]
    assert again.json()["tracking_code"] == first.json()["tracking_code"]
    other = _case(client, client_ref="ref-99999999")
    assert other.json()["reference"] != first.json()["reference"]


def test_client_ref_must_be_a_plain_token(client):
    assert _case(client, client_ref="bad ref with spaces").status_code == 422


def test_new_requests_are_limited_per_address(client, monkeypatch):
    monkeypatch.setattr(cases.create_limit, "limit", 2)
    assert _case(client).status_code == 201
    assert _case(client).status_code == 201
    r = _case(client)
    assert r.status_code == 429
    assert r.json()["detail"]["code"] == "rate_limited" and r.headers["Retry-After"]


def test_code_sends_are_limited_per_address_across_emails(client, email_otp, monkeypatch):
    monkeypatch.setattr(cases.code_send_limit, "limit", 2)
    assert client.post("/api/verify/send", json={"email": "a@example.com"}).status_code == 200
    assert client.post("/api/verify/send", json={"email": "b@example.com"}).status_code == 200
    r = client.post("/api/verify/send", json={"email": "c@example.com"})
    assert r.status_code == 429 and r.json()["detail"]["code"] == "rate_limited"
    assert len(email_otp) == 2


def _chat(client, message):
    return client.post("/api/chat", json={"message": message, "history": []}).json()


def test_fallback_greets_instead_of_escalating(client):
    for message in ("مرحبا", "hi there", "شكرًا"):
        r = _chat(client, message)
        assert r["action"] == "answer" and not r["needs_contact"]


def test_fallback_sends_personal_questions_to_verification(client):
    assert _chat(client, "متى تنتهي عضويتي؟")["action"] == "verify"
    assert _chat(client, "When does my membership expire?")["action"] == "verify"


def test_fallback_files_complaints_and_suggestions_with_their_type(client):
    assert _chat(client, "عندي شكوى على تأخر الشهادة")["category"] == "complaint"
    assert _chat(client, "I have a suggestion for the events")["category"] == "suggestion"


def test_fallback_answers_an_faq_question_from_the_stored_answer(client):
    r = _chat(client, "ما دور جمعية تجربة العميل؟")
    assert r["action"] == "answer" and r["sources"]
    assert "ثقافة تجربة العميل" in r["answer"]
    r = _chat(client, "ما الفعاليات القادمة للجمعية؟")
    assert r["action"] == "answer" and r["sources"]


def test_fallback_still_escalates_what_it_cannot_answer(client):
    r = _chat(client, "ما هو سعر الذهب اليوم؟")
    assert r["action"] == "escalate" and r["category"] is None
    assert "جوال" not in r["answer"]  # replies go by email only


# ---------- Final verification pass ----------
def test_same_client_ref_with_a_different_request_is_refused(client):
    assert _case(client, client_ref="ref-samesame").status_code == 201
    r = _case(client, client_ref="ref-samesame", question="سؤال مختلف تمامًا")
    assert r.status_code == 409 and r.json()["detail"]["code"] == "client_ref_reused"


def test_simultaneous_duplicates_create_one_case(client):
    from concurrent.futures import ThreadPoolExecutor
    from sqlmodel import Session, select
    from app.db import SupportCase, engine
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(lambda _: _case(client, client_ref="ref-parallel1"), range(8)))
    assert {r.status_code for r in results} == {201}
    assert len({r.json()["reference"] for r in results}) == 1
    with Session(engine) as s:
        assert len(s.exec(select(SupportCase)).all()) == 1


def test_after_a_restart_the_same_ref_is_a_new_case(client):
    """Documented limit: the duplicate guard is in memory."""
    first = _case(client, client_ref="ref-restart1").json()
    cases.recent_creates.reset()  # what a restart does
    assert _case(client, client_ref="ref-restart1").json()["reference"] != first["reference"]


def test_forwarded_address_cannot_be_faked_with_trusted_hops(client, monkeypatch):
    from app import config
    monkeypatch.setattr(config, "TRUSTED_PROXY_HOPS", 1)
    monkeypatch.setattr(cases.create_limit, "limit", 2)
    # The visitor writes a different fake address each time; the proxy appends the real one.
    for i in range(2):
        assert _case_from(client, f"10.0.0.{i}, 203.0.113.7").status_code == 201
    assert _case_from(client, "10.0.0.99, 203.0.113.7").status_code == 429
    # Another visitor (another real address) is not blocked.
    assert _case_from(client, "203.0.113.8").status_code == 201


def test_without_trusted_hops_the_proxy_choice_is_kept(client, monkeypatch):
    from app import config
    monkeypatch.setattr(config, "TRUSTED_PROXY_HOPS", 0)
    monkeypatch.setattr(cases.create_limit, "limit", 1)
    assert _case_from(client, "203.0.113.7").status_code == 201
    assert _case_from(client, "203.0.113.8").status_code == 429  # TestClient has one address


def _case_from(client, forwarded):
    return client.post("/api/support-cases", headers={"X-Forwarded-For": forwarded},
                       json={"question": "سؤال", "language": "ar", "anonymous": True})


def test_fallback_answers_paraphrases_of_faq_questions(client):
    for message in ("وين ألقى الفعاليات القادمة؟", "كيف أتواصل مع فريق الدعم", "Where can I find the upcoming events?",
                    "How do I contact the support team?", "ما دور الجمعية؟"):
        r = _chat(client, message)
        assert r["action"] == "answer" and r["sources"], message


def test_fallback_does_not_answer_similar_but_unrelated_questions(client):
    for message in ("أين أجد الوظائف القادمة؟", "كيف أتواصل مع شركة الاتصالات؟", "Where can I find upcoming jobs?",
                    "متى تنتهي الفعالية؟", "ما دور وزارة التجارة؟", "How do I contact the ministry?"):
        r = _chat(client, message)
        assert r["action"] == "escalate", (message, r["answer"])


def test_fallback_never_shows_member_data_for_personal_questions(client):
    for message in ("كم باقي على عضويتي؟", "أبغى أجدد عضويتي", "Is my membership active?", "show my account"):
        r = _chat(client, message)
        assert r["action"] == "verify", message
        assert "@" not in r["answer"] and not r["sources"]


def test_fallback_does_not_answer_a_specific_membership_question_with_the_price_list(client):
    for message in ("هل العضوية تشمل التأمين الطبي؟", "Does the membership include health insurance?"):
        assert _chat(client, message)["action"] == "escalate", message
    assert _chat(client, "كم سعر عضوية داعم؟")["action"] == "answer"


def test_fallback_prefers_the_faq_entry_asked_word_for_word(client):
    r = _chat(client, "كيف أتقدم بطلب الانضمام؟")
    assert r["action"] == "answer" and "عضويات" not in r["answer"]


def test_forwarded_address_read_across_several_header_lines(client, monkeypatch):
    """A forged first line must not win when the proxy adds its own line."""
    from app import config
    monkeypatch.setattr(config, "TRUSTED_PROXY_HOPS", 1)
    monkeypatch.setattr(cases.create_limit, "limit", 1)
    body = {"question": "سؤال", "language": "ar", "anonymous": True}
    first = client.post("/api/support-cases", json=body,
                        headers=[("X-Forwarded-For", "10.9.9.1"), ("X-Forwarded-For", "203.0.113.7")])
    forged = client.post("/api/support-cases", json=body,
                         headers=[("X-Forwarded-For", "10.9.9.2"), ("X-Forwarded-For", "203.0.113.7")])
    assert first.status_code == 201 and forged.status_code == 429


def test_fallback_answers_the_welcome_screen_membership_questions(client):
    # "أي عضوية تناسبني؟" is the first suggestion visitors see; it must not be sent to the team.
    for message in ("أي عضوية تناسبني؟", "ما هي العضويات المتاحة؟", "وش أفضل عضوية للطلاب؟",
                    "Which membership suits me?", "What memberships are available?"):
        r = _chat(client, message)
        assert r["action"] == "answer" and r["sources"], message
    # "أي" is matched as a word: it must not turn a specific question into the price list.
    assert _chat(client, "هل العضوية تشمل الفعاليات؟")["action"] == "escalate"


def test_fallback_introduces_the_association_from_the_faq(client):
    about = _chat(client, "ما دور جمعية تجربة العميل؟")["answer"]
    for message in ("ما هي جمعية تجربة العميل؟", "عرفني بالجمعية"):
        r = _chat(client, message)
        assert r["action"] == "answer" and r["answer"] == about, message
    for message in ("What is the CX association?", "What does the association do?"):
        assert _chat(client, message)["action"] == "answer", message
    # A specific question about the association is still not answered with the introduction.
    for message in ("هل الجمعية ربحية؟", "هل الجمعية توفر مواقف سيارات؟"):
        assert _chat(client, message)["action"] == "escalate", message
