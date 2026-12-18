"""Rule-based fallback agent (keyword matching, no AI).

Used when there is no OPENAI_API_KEY (tests, offline demo) and whenever the LLM
agent in app/agent.py fails, so the chat always answers.
"""
import re

from .memberships import get_tiers
from .schemas import ChatAction, ChatResponse, ChatTurn, Lang, Source, Tier

# Stable tier ids from cxa.sa/api/MemberShip/public (never match on display names).
TIER_AFFILIATE = "f1aecbd7-45e8-4438-919d-45a41b5d54f5"
TIER_AMBASSADOR = "5c54d2bc-2d3c-41e7-949c-62d45c22093b"
TIER_SUPPORTER = "85eb5afe-b4df-436d-b153-d2daa4acb6ce"

_ARABIC = re.compile(r"[\u0600-\u06FF]")

# Intent keywords (stub only).
_UNPUBLISHED = ("شرط", "شروط", "خصم", "تقسيط", "استرداد", "condition", "eligib", "discount", "refund", "installment")
_VOTE = ("تصويت", "الجمعية العمومية", "vote", "general assembly")
_EXCLUSIVE = ("حصري", "حصرية", "ترحيب", "exclusive", "welcome")
_BASIC = ("ارخص", "أرخص", "أقل", "اقل", "بسيط", "cheapest", "basic", "lowest")
_MEMBERSHIP = ("عضوي", "اشتراك", "انضم", "فئ", "member", "join", "tier", "fee", "price")
# The tier list answers only general questions (fees, types, joining). "Does membership include
# insurance?" names a membership but asks something the list doesn't answer: it is escalated.
_GENERAL = ("رسوم", "سعر", "اسعار", "أسعار", "كم", "انواع", "أنواع", "الفرق", "قارن", "مقارن", "انضم", "تقديم",
            "اقدم", "أقدم", "تسجيل", "اشترك", "fee", "price", "cost", "how much", "type", "kind", "difference",
            "compare", "join", "apply", "sign up", "register", "option", "which")
# Whole words that also make a membership question general ("أي عضوية تناسبني؟", "ما العضويات المتاحة؟").
# Matched as words, not inside other words: "أي" must not match inside "الفعاليات".
_GENERAL_WORDS = {"اي", "انسب", "تناسب", "تناسبني", "يناسبني", "مناسب", "مناسبه", "مناسبة", "متاح", "متاحه", "متاحة",
                  "المتاح", "المتاحه", "المتاحة", "عضويات", "العضويات", "ماهي", "افضل", "احسن", "available", "suit", "suits", "best",
                  "memberships", "options"}
# "What is the association?": the message names the association and asks nothing more specific.
_ASSOCIATION = ("جمعي", "association", "cxa")
_ABOUT_WORDS = {"دور", "تعريف", "عرفني", "بالجمعيه", "بالجمعية", "نبذه", "نبذة", "هدف", "اهداف", "cx", "role", "purpose", "mission", "overview"}
# Questions about the visitor's own record: they go to verification, never to an answer.
_PERSONAL = ("عضويتي", "اشتراكي", "حسابي", "بياناتي", "تجديد عضويت", "my membership", "my account",
             "my subscription", "my details", "my renewal", "renew my", "my payment", "مدفوعاتي", "دفعتي")
# Requests only staff can handle, by type (checked in this order).
_REQUEST = (
    ("complaint", ("شكوى", "اشتكي", "أشتكي", "اشتكى", "متضايق", "زعلان", "سيئ", "سيئة", "complain", "complaint")),
    ("suggestion", ("اقتراح", "اقترح", "مقترح", "suggest", "suggestion", "idea for")),
    ("service", ("شهادة", "شهادتي", "فاتورة", "إيصال", "ايصال", "certificate", "invoice", "receipt")),
)
_GREETING = re.compile(
    r"^\s*(السلام عليكم|سلام|مرحبا|مرحبًا|أهلا|أهلًا|اهلا|هلا|صباح الخير|مساء الخير|شكرا|شكرًا|يعطيك العافية|"
    r"hi|hello|hey|good morning|good evening|thanks|thank you)[\s!.,،؟?]*(\S+[\s!.,،؟?]*)?$", re.IGNORECASE)

_SOURCE = {"ar": "صفحة العضويات", "en": "Memberships page"}


def detect_lang(text: str) -> Lang:
    return "ar" if _ARABIC.search(text) else "en"


def _has(text: str, words: tuple[str, ...]) -> bool:
    from .knowledge import normalize_arabic  # "أنضم" and "انضم" are the same word here
    lowered = normalize_arabic(text).lower()
    return any(normalize_arabic(w).lower() in lowered for w in words)


def _price(tier: Tier, lang: Lang) -> str:
    amount = f"{tier.price_sar:,.0f}"
    return f"{amount} ريال سنويًا" if lang == "ar" else f"SAR {amount} per year"


def _source(tier: Tier, lang: Lang) -> Source:
    return Source(title=_SOURCE[lang], url=tier.source_url)


def _recommend(tier: Tier, lang: Lang, reason: str) -> ChatResponse:
    features = "\n".join(f"• {f}" for f in getattr(tier.features, lang))
    if lang == "ar":
        answer = f"أنصحك بعضوية {tier.name.ar} ({_price(tier, lang)})، لأنها {reason}.\n\nمزاياها:\n{features}"
    else:
        answer = f"I recommend the {tier.name.en} membership ({_price(tier, lang)}) because it {reason}.\n\nBenefits:\n{features}"
    return ChatResponse(answer=answer, lang=lang, action=ChatAction.recommend,
                        tier_id=tier.id, sources=[_source(tier, lang)])


_TEXT = {
    "escalate": {
        "ar": "لم أجد إجابة موثوقة لهذا السؤال في مصادر الجمعية، ولن أخمّن. أستطيع تحويل سؤالك لفريق الدعم.",
        "en": "I couldn't find a reliable answer in the association's sources, so I won't guess. I can pass your question to the support team.",
    },
    "request": {
        "ar": "سأحوّل طلبك لفريق الجمعية مع ملخص جاهز حتى يتابعه المسؤول.",
        "en": "I'll pass your request to the association's team with a ready summary so the right person can follow up.",
    },
    "verify": {
        "ar": "لعرض بيانات عضويتك أحتاج أولًا إلى التحقق من هويتك برمز يصل إلى بريدك الإلكتروني.",
        "en": "To show your membership details I first need to verify your identity with a code sent to your email.",
    },
    "greeting": {
        "ar": "أهلًا بك! أستطيع مساعدتك في العضويات والرسوم والانضمام وخدمات الجمعية. بماذا أخدمك؟",
        "en": "Hello! I can help with memberships, fees, joining and the association's services. How can I help?",
    },
}


def _escalate(message: str, lang: Lang, category: str | None = None) -> ChatResponse:
    from .redact import redact
    return ChatResponse(answer=_TEXT["request" if category else "escalate"][lang], lang=lang,
                        action=ChatAction.escalate, needs_contact=True, category=category,
                        summary=f"[{lang}] {redact(message.strip())[:300]}")


# ---------- FAQ by shared words (no AI): only a clear match is answered ----------
_STOP = {
    "هل", "ما", "ماذا", "كيف", "متى", "اين", "أين", "من", "في", "على", "عن", "الى", "إلى", "او", "أو", "و", "ان", "أن",
    "هو", "هي", "لي", "لك", "مع", "هذا", "هذه", "ذلك", "يوجد", "فيه", "ممكن", "اريد", "أريد", "ابغى", "أبغى", "ابي", "أبي",
    "الجمعية", "جمعية", "تجربة", "العميل", "اجد", "اعرف", "اتعرف", "يمكن", "يمكنني", "استطيع", "وين", "القي", "الاقي", "ودي",
    "the", "a", "an", "is", "are", "do", "does", "can", "i", "you", "how", "what", "when", "where", "who", "to", "of",
    "in", "on", "for", "and", "or", "my", "me", "there", "any", "it", "association", "customer", "experience",
    "find", "get", "know", "about", "see", "please", "your", "this", "that",
}


def _words(text: str) -> set[str]:
    from .knowledge import normalize_arabic
    words = set()
    for w in re.findall(r"\w+", normalize_arabic(text).lower()):
        if w in _STOP:
            continue
        if w.startswith(("ال", "لل")) and len(w) > 4:  # "العضوية" and "عضوية" are the same word here
            w = w[2:]
        if len(w) >= 2 and w not in _STOP:
            words.add(w)
    return words


def _general(message: str) -> bool:
    from .knowledge import normalize_arabic
    if _has(message, _GENERAL):
        return True
    tokens = set(re.findall(r"\w+", normalize_arabic(message).lower()))
    return bool(tokens & {normalize_arabic(w) for w in _GENERAL_WORDS})


def _about(message: str, lang: Lang) -> ChatResponse | None:
    """The FAQ entry that introduces the association, when the visitor just asks what it is."""
    if not _has(message, _ASSOCIATION) or not _words(message) <= _ABOUT_WORDS:
        return None
    try:
        from sqlmodel import Session, select
        from .db import FaqItem, engine
        with Session(engine) as session:
            items = session.exec(select(FaqItem)).all()
    except Exception:  # noqa: BLE001 - no database: the caller escalates
        return None
    for item in items:
        question, answer = getattr(item, f"question_{lang}"), getattr(item, f"answer_{lang}")
        if question and answer and _has(question, _ASSOCIATION) and _words(question) <= _ABOUT_WORDS:
            title = (item.source_title_en if lang == "en" else None) or item.source_title
            return ChatResponse(answer=answer, lang=lang, action=ChatAction.answer,
                                sources=[Source(title=title, url=item.source_url or "")])
    return None


def _faq_match(message: str, lang: Lang, min_score: float = 0.6) -> ChatResponse | None:
    """The approved FAQ answer whose question shares most of the visitor's words, or None.
    The answer is the stored text itself, so nothing is invented. min_score 1.0: the same words."""
    try:
        from sqlmodel import Session, select
        from .db import FaqItem, engine
        with Session(engine) as session:
            items = session.exec(select(FaqItem)).all()
    except Exception:  # noqa: BLE001 - no database: the caller escalates
        return None
    asked = _words(message)
    if not asked:
        return None
    best, best_score = None, 0.0
    for item in items:
        question, answer = getattr(item, f"question_{lang}"), getattr(item, f"answer_{lang}")
        if not question or not answer:
            continue
        shared = asked & _words(question)
        union = asked | _words(question)
        score = len(shared) / len(union)
        # Two shared words, or the very same single word ("ما دور الجمعية؟").
        if (len(shared) >= 2 or len(union) == 1) and score > best_score:
            best, best_score = item, score
    if best is None or best_score < min_score:
        return None
    title = (best.source_title_en if lang == "en" else None) or best.source_title
    return ChatResponse(answer=getattr(best, f"answer_{lang}"), lang=lang, action=ChatAction.answer,
                        sources=[Source(title=title, url=best.source_url or "")])


def run_rules(message: str, history: list[ChatTurn]) -> ChatResponse:
    lang = detect_lang(message)
    tiers = {t.id: t for t in get_tiers()}

    if _GREETING.match(message):
        return ChatResponse(answer=_TEXT["greeting"][lang], lang=lang, action=ChatAction.answer)
    if _has(message, _PERSONAL):
        return ChatResponse(answer=_TEXT["verify"][lang], lang=lang, action=ChatAction.verify)
    for category, words in _REQUEST:
        if _has(message, words):
            return _escalate(message, lang, category)
    if _has(message, _UNPUBLISHED):
        return _escalate(message, lang)
    if _has(message, _VOTE) and TIER_SUPPORTER in tiers:
        reason = "الوحيدة التي تمنح حق الحضور والتصويت في الجمعية العمومية" if lang == "ar" else "is the only tier with the right to attend and vote in the General Assembly"
        return _recommend(tiers[TIER_SUPPORTER], lang, reason)
    if _has(message, _EXCLUSIVE) and TIER_AMBASSADOR in tiers:
        reason = "تضيف الفعاليات الحصرية والترحيب الشخصي في قنوات الجمعية" if lang == "ar" else "adds exclusive events and a personal welcome on the association's channels"
        return _recommend(tiers[TIER_AMBASSADOR], lang, reason)
    if _has(message, _BASIC) and TIER_AFFILIATE in tiers:
        reason = "تغطي البطاقة والفعاليات وخصومات الشركاء بأقل رسوم" if lang == "ar" else "covers the card, events and partner discounts at the lowest fee"
        return _recommend(tiers[TIER_AFFILIATE], lang, reason)
    if exact := _faq_match(message, lang, min_score=1.0):  # the FAQ's own question, in other words
        return exact
    if about := _about(message, lang):
        return about
    if _has(message, _MEMBERSHIP) and _general(message):
        lines = "\n".join(f"• {getattr(t.name, lang)}: {_price(t, lang)}" for t in tiers.values())
        answer = (
            f"لدى الجمعية {len(tiers)} عضويات:\n{lines}\n\nهل تهمك الفعاليات الحصرية، أو التصويت في الجمعية العمومية، أو تبحث عن الأساسيات بأقل رسوم؟"
            if lang == "ar" else
            f"The association offers {len(tiers)} memberships:\n{lines}\n\nDo you care about exclusive events, voting in the General Assembly, or just the essentials at the lowest fee?"
        )
        source = next(iter(tiers.values()))
        return ChatResponse(answer=answer, lang=lang, action=ChatAction.answer, sources=[_source(source, lang)])
    return _faq_match(message, lang) or _escalate(message, lang)
