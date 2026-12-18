"""Approved answers close to a waiting request's question ("can I help while you wait?").

Shown to the visitor on their request in «طلباتي» while the team hasn't replied (followup.py sends
them there when the reply is late). Only entries the assistant answers from are used: never an
entry imported from Excel that is still waiting for review. Nothing is generated: each suggestion
is an FAQ entry as written, with its source.

With an OpenAI key the semantic index (knowledge.search) finds them; without one (tests, offline
demo), or if it fails, a word match on normalized Arabic/English text does.
"""
import logging
import math
import re
from dataclasses import dataclass

from sqlmodel import Session, select

from . import config
from .db import FaqItem

log = logging.getLogger(__name__)

LIMIT = 3
MIN_WORD_SCORE = 0.34

_MARKS = re.compile(r"[ً-ْٰـ]")  # tashkeel and tatweel
_LETTERS = str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي"})
_NOT_WORD = re.compile(r"[^\w]+")
STOP = set("""من في على عن الى إلى هل ما ماذا كيف متى اين أين هو هي هذا هذه ذلك التي الذي ان أن او أو لا لم لن
يا لي لك ممكن ابي أبي ابغى ابغي اريد أريد عندي عندكم انا أنا نحن كم اي أي مع بعد قبل كل وش ايش شو
the a an is are am to of in on for how what when where can could i my me do does you your we our it this that
with and or be have has""".split())


def normalize(text: str) -> str:
    """For matching only (the text itself is never changed): no tashkeel or tatweel, one form of
    alef, teh marbuta as heh, alef maqsura as yeh, lower case, single spaces."""
    text = _MARKS.sub("", (text or "").translate(_LETTERS)).lower()
    return " ".join(_NOT_WORD.sub(" ", text).split())


def _stem(word: str) -> str:
    for prefix in ("وال", "بال", "فال", "كال", "لل", "ال"):
        if word.startswith(prefix) and len(word) - len(prefix) >= 2:
            return word[len(prefix):]
    return word


def words(text: str) -> set[str]:
    return {_stem(w) for w in normalize(text).split() if w not in STOP and len(w) > 1}


@dataclass
class Suggestion:
    id: str
    question: str
    answer: str
    source_title: str
    source_url: str


def _usable(session: Session) -> list[FaqItem]:
    return list(session.exec(select(FaqItem).where(FaqItem.pending_review == False)))  # noqa: E712


def _out(item: FaqItem, lang: str) -> Suggestion:
    other = "ar" if lang == "en" else "en"
    pick = lambda field: getattr(item, f"{field}_{lang}") or getattr(item, f"{field}_{other}") or ""  # noqa: E731
    source = (item.source_title_en if lang == "en" else None) or item.source_title
    return Suggestion(id=item.id, question=pick("question"), answer=pick("answer"),
                      source_title=source, source_url=item.source_url or "")


def by_words(question: str, items: list[FaqItem]) -> list[FaqItem]:
    asked = words(question)
    if not asked:
        return []
    scored = []
    for item in items:
        q = words(f"{item.question_ar or ''} {item.question_en or ''}")
        a = words(f"{item.answer_ar or ''} {item.answer_en or ''}")
        hits = 2 * len(asked & q) + len(asked & (a - q))
        score = hits / (2 * math.sqrt(len(asked) * max(len(q), 1)))
        if score >= MIN_WORD_SCORE:
            scored.append((score, item))
    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [item for _, item in scored]


def for_question(session: Session, question: str, lang: str) -> list[Suggestion]:
    items = _usable(session)
    by_id = {i.id: i for i in items}
    found: list[FaqItem] = []
    if config.AGENT_ENABLED:
        try:
            from .knowledge import search
            for hit in search(question, k=LIMIT * 3):
                if hit.item_id in by_id and by_id[hit.item_id] not in found:
                    found.append(by_id[hit.item_id])
        except Exception:  # noqa: BLE001 (fall back to the word match)
            log.exception("suggestion search failed")
            found = []
    if not found:
        found = by_words(question, items)
    return [_out(item, lang) for item in found[:LIMIT]]
