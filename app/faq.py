"""FAQ stored in the database (faq_categories, faq_items). No agent calls.

data/faq.json is only the initial content: it is loaded once, when the
tables are empty. Staff-approved answers are added as new rows.
"""
import json
import re
from datetime import date
from pathlib import Path

from sqlmodel import Session, func, select

from .db import FaqCategory as CategoryRow, FaqItem as ItemRow
from .schemas import FaqCategory, FaqItem, FaqItemAdmin, FaqItemWrite, FaqSource, Localized

SEED_FILE = Path(__file__).resolve().parent.parent / "data" / "faq.json"
_ARABIC = re.compile(r"[\u0600-\u06FF]")


def _backfill_source_titles(session: Session, data: dict) -> None:
    """Rows seeded before source titles were bilingual get their English title from the seed."""
    english = {item["source"]["title"]["ar"]: item["source"]["title"]["en"]
               for cat in data["categories"] for item in cat["items"]}
    rows = session.exec(select(ItemRow).where(ItemRow.source_title_en == None)).all()  # noqa: E711
    for row in rows:
        if row.source_title in english:
            row.source_title_en = english[row.source_title]
            session.add(row)
    session.commit()


def seed_faq(session: Session) -> None:
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    if session.exec(select(CategoryRow.id)).first():
        _backfill_source_titles(session, data)
        return
    for position, cat in enumerate(data["categories"]):
        session.add(CategoryRow(id=cat["id"], title_ar=cat["title"]["ar"],
                                title_en=cat["title"]["en"], position=position))
        for item in cat["items"]:
            session.add(ItemRow(
                category_id=cat["id"],
                question_ar=item["question"]["ar"], question_en=item["question"]["en"],
                answer_ar=item["answer"]["ar"], answer_en=item["answer"]["en"],
                source_title=item["source"]["title"]["ar"], source_title_en=item["source"]["title"]["en"],
                source_url=item["source"]["url"] or None,
                checked_at=date.fromisoformat(item["checked_at"]), demo=item.get("demo", True)))
    session.commit()


def _localized(ar: str | None, en: str | None) -> Localized:
    # Staff write in one language; the other slot falls back to it (the UI sets dir="auto").
    return Localized(ar=ar or en or "", en=en or ar or "")


def category_ids(session: Session) -> set[str]:
    return set(session.exec(select(CategoryRow.id)).all())


def get_faq(session: Session) -> list[FaqCategory]:
    cats = session.exec(select(CategoryRow).order_by(CategoryRow.position)).all()
    items = session.exec(select(ItemRow).where(ItemRow.pending_review == False)  # noqa: E712
                         .order_by(ItemRow.created_at)).all()
    return [FaqCategory(
        id=c.id, title=Localized(ar=c.title_ar, en=c.title_en),
        items=[FaqItem(id=i.id, question=_localized(i.question_ar, i.question_en),
                       answer=_localized(i.answer_ar, i.answer_en),
                       source=FaqSource(title=_localized(i.source_title, i.source_title_en), url=i.source_url or ""),
                       langs=[lang for lang in ("ar", "en") if getattr(i, f"question_{lang}")],
                       checked_at=i.checked_at.isoformat(), demo=i.demo)
               for i in items if i.category_id == c.id],
    ) for c in cats]


def add_approved(session: Session, *, category_id: str, question: str, answer: str,
                 source_title: str, source_url: str | None, unanswered_id: str,
                 question_en: str | None = None, answer_en: str | None = None,
                 source_title_en: str | None = None) -> ItemRow:
    lang = "ar" if _ARABIC.search(question + answer) else "en"
    fields = {f"question_{lang}": question, f"answer_{lang}": answer}
    if lang == "ar":  # optional English translation alongside Arabic text
        fields.update(question_en=(question_en or "").strip() or None, answer_en=(answer_en or "").strip() or None,
                      source_title_en=(source_title_en or "").strip() or None)
    item = ItemRow(category_id=category_id, source_title=source_title, source_url=source_url,
                   checked_at=date.today(), demo=False, unanswered_id=unanswered_id, **fields)
    session.add(item)
    return item


# ---------- staff editor ----------
def admin_items(session: Session, last_actions: dict) -> list[FaqItemAdmin]:
    rows = session.exec(select(ItemRow).order_by(ItemRow.created_at)).all()
    out = []
    for r in rows:
        last = last_actions.get(r.id)
        out.append(FaqItemAdmin(
            id=r.id, category_id=r.category_id, question_ar=r.question_ar, question_en=r.question_en,
            answer_ar=r.answer_ar, answer_en=r.answer_en, source_title=r.source_title,
            source_title_en=r.source_title_en, source_url=r.source_url, checked_at=r.checked_at.isoformat(),
            demo=r.demo or r.pending_review, pending_review=r.pending_review, last_action=last.action if last else None, last_actor=last.actor if last else None,
            last_at=last.at.isoformat() if last else None))
    return out


def write_item(session: Session, payload: FaqItemWrite, item: ItemRow | None = None) -> ItemRow:
    """Creates a new entry or overwrites an existing one; marks it verified today."""
    item = item or ItemRow(category_id=payload.category_id, source_title=payload.source_title,
                           checked_at=date.today())
    for name, value in payload.model_dump().items():
        setattr(item, name, value)
    if not payload.demo:  # saved as approved from the editor ("save and approve"): reviewed
        item.pending_review = False
    item.checked_at = date.today()
    session.add(item)
    return item


def question_text(item: ItemRow) -> str:
    return item.question_ar or item.question_en or ""


def approved_count(session: Session) -> int:
    return session.exec(select(func.count()).select_from(ItemRow).where(ItemRow.demo == False,  # noqa: E712
                                                                        ItemRow.pending_review == False)).one()  # noqa: E712
