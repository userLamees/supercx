"""Excel for the team: one workbook to export, and the knowledge base to import.

Export (export_workbook): one .xlsx with four sheets, ready to filter and sort.
- Summary: the period's numbers (requests by status and type, overdue now, how requests closed,
  unanswered questions, knowledge entries).
- Requests: one row per request; overdue ones are marked and shaded. Contact details only when
  asked for (include_contact), as they are personal data.
- Unanswered questions, and the Knowledge base. The knowledge sheet has the same columns as the
  import template, so it can be edited in Excel and imported back (rows keep their ID).
Right to left in Arabic, header row fixed, filters on, real dates. Text that starts like a formula
is stored as text, never run.

Import (read_import, then apply_import): the knowledge sheet, from the template or an export.
Every row is cleaned and checked before anything is saved, and the staff see the result first:
- cleaned: spaces trimmed, repeated spaces and blank lines removed, the category matched by its
  Arabic or English name (or ID), a link without http:// completed.
- skipped: empty rows; a question repeated in the file; a question already in the knowledge base
  (matched ignoring hamza/alef forms, teh marbuta, alef maqsura and tashkeel).
- errors (row number and reason): no question, no answer, no source, unknown category, text too
  long, a formula, a link that isn't a web address, an ID that doesn't exist.
New entries are saved waiting for review (FaqItem.pending_review): the assistant doesn't answer
from them until a staff member approves them. A row with an ID updates that entry directly, as an
edit in the knowledge editor would.
"""
import io
import re
from dataclasses import dataclass, field
from datetime import date, datetime, timezone
from typing import Optional

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from sqlmodel import Session, func, select

from .cases import RIYADH, case_reference, due_at, is_overdue
from .db import FaqCategory, FaqItem, SupportCase, UnansweredQuestion
from .export import LABELS
from .followups import due_from
from .suggest import normalize

MAX_BYTES = 5 * 1024 * 1024
MAX_ROWS = 2000
LIMITS = {"question_ar": 500, "question_en": 500, "answer_ar": 4000, "answer_en": 4000,
          "source_title": 300, "source_title_en": 300, "source_url": 500}

INDIGO, WHITE, LATE, SOFT = "3D3D96", "FFFFFF", "F7E8E8", "EDEDF7"
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"

# ---------- the knowledge sheet's columns (export and import) ----------
KNOWLEDGE_COLUMNS = [  # key, Arabic header, English header, width
    ("id", "المعرّف (اتركه فارغًا للسؤال الجديد)", "ID (leave empty for a new question)", 18),
    ("category", "التصنيف", "Category", 20),
    ("question_ar", "السؤال بالعربية", "Question (Arabic)", 40),
    ("answer_ar", "الإجابة بالعربية", "Answer (Arabic)", 60),
    ("question_en", "السؤال بالإنجليزية", "Question (English)", 40),
    ("answer_en", "الإجابة بالإنجليزية", "Answer (English)", 60),
    ("source_title", "المصدر", "Source", 28),
    ("source_title_en", "المصدر بالإنجليزية", "Source (English)", 28),
    ("source_url", "رابط المصدر", "Source link", 32),
    ("status", "الحالة (لا تُستورد)", "Status (not imported)", 18),
    ("checked_at", "آخر تحقق (لا يُستورد)", "Last checked (not imported)", 16),
]
# Header names understood on import: the template's (both languages), and short ones people type.
ALIASES = {"المعرّف": "id", "ID": "id", "السؤال": "question_ar", "الإجابة": "answer_ar", "Question": "question_en",
           "Answer": "answer_en", "Source": "source_title", "الرابط": "source_url", "Link": "source_url",
           "Status": "status", "الحالة": "status"}
HEADER_KEYS = {normalize(name): key for name, key in ALIASES.items()}
for _key, _ar, _en, _ in KNOWLEDGE_COLUMNS:
    for _name in (_ar, _en, _key):
        HEADER_KEYS[normalize(_name)] = _key

TITLES = {
    "ar": {"summary": "الملخص", "cases": "الطلبات", "unanswered": "أسئلة بلا إجابة", "knowledge": "قاعدة المعرفة",
           "help": "طريقة التعبئة", "categories": "التصنيفات"},
    "en": {"summary": "Summary", "cases": "Requests", "unanswered": "Unanswered", "knowledge": "Knowledge base",
           "help": "How to fill", "categories": "Categories"},
}
WORDS = {
    "ar": {"period": "الفترة", "all": "كل الوقت", "made": "أُعدّ في", "total": "كل الطلبات", "overdue_now": "متأخرة الآن",
           "by_status": "حسب الحالة", "by_type": "حسب النوع", "closed_by": "كيف أُغلقت", "unanswered": "أسئلة بلا إجابة (بانتظار)",
           "kn_live": "إجابات يجيب منها المساعد", "kn_review": "بانتظار المراجعة", "yes": "نعم", "no": "",
           "approved": "معتمد", "initial": "محتوى أولي", "review": "بانتظار المراجعة",
           "helpful": "أفاد الرد صاحبه", "auto": "تلقائيًا", "staff": "الفريق", "legacy": "سابقة",
           "self_service": "وجد صاحبه الإجابة"},
    "en": {"period": "Period", "all": "All time", "made": "Made on", "total": "All requests", "overdue_now": "Overdue now",
           "by_status": "By status", "by_type": "By type", "closed_by": "How they closed", "unanswered": "Unanswered (waiting)",
           "kn_live": "Answers the assistant uses", "kn_review": "Waiting for review", "yes": "Yes", "no": "",
           "approved": "Approved", "initial": "Initial content", "review": "Waiting for review",
           "helpful": "Helpful reply", "auto": "Automatically", "staff": "Team", "legacy": "Earlier",
           "self_service": "Found the answer"},
}
CASE_HEADERS = {
    "ar": ["رقم الطلب", "التاريخ", "النوع", "الحالة", "متأخر", "موعد الرد", "اللغة", "السؤال", "الملخص", "رد الفريق",
           "وقت الرد", "الموظف", "كيف أُغلق", "التواصل"],
    "en": ["Request", "Date", "Type", "Status", "Overdue", "Reply due", "Language", "Question", "Summary", "Team reply",
           "Replied at", "Staff member", "How it closed", "Contact"],
}
CASE_WIDTHS = [12, 17, 14, 14, 8, 17, 9, 50, 40, 50, 17, 14, 18, 26]
UNANSWERED_HEADERS = {"ar": ["السؤال", "عدد مرات التكرار", "أول ظهور", "آخر ظهور", "الحالة"],
                      "en": ["Question", "Times asked", "First seen", "Last seen", "Status"]}


# ---------- writing ----------
def _local(dt: Optional[datetime]) -> Optional[datetime]:
    """A real date for Excel, in Riyadh time (Excel has no time zones)."""
    if dt is None:
        return None
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).astimezone(RIYADH).replace(tzinfo=None)


def _put(ws, row: int, col: int, value):
    cell = ws.cell(row=row, column=col, value=value)
    if isinstance(value, str) and value[:1] in ("=", "+", "-", "@"):
        cell.data_type = "s"  # text that looks like a formula stays text
    elif isinstance(value, datetime):
        cell.number_format = "yyyy-mm-dd hh:mm"
    elif isinstance(value, date):
        cell.number_format = "yyyy-mm-dd"
    return cell


def _sheet(wb: Workbook, title: str, lang: str, headers: list[str], widths: list[int], first: bool = False):
    ws = wb.active if first else wb.create_sheet()
    ws.title = title
    ws.sheet_view.rightToLeft = lang == "ar"
    for col, (name, width) in enumerate(zip(headers, widths), start=1):
        cell = ws.cell(row=1, column=col, value=name)
        cell.font = Font(bold=True, color=WHITE)
        cell.fill = PatternFill("solid", fgColor=INDIGO)
        cell.alignment = Alignment(vertical="center", wrap_text=True)
        ws.column_dimensions[get_column_letter(col)].width = width
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = "A2"
    return ws


def _rows(ws, rows: list[list], wrap_from: int = 0) -> None:
    for r, values in enumerate(rows, start=2):
        for c, value in enumerate(values, start=1):
            cell = _put(ws, r, c, value)
            if wrap_from and c >= wrap_from:
                cell.alignment = Alignment(wrap_text=True, vertical="top")
    if ws.max_column and ws.max_row:
        ws.auto_filter.ref = f"A1:{get_column_letter(ws.max_column)}{max(ws.max_row, 1)}"


def _status(value) -> str:
    return getattr(value, "value", value)


def _knowledge_rows(session: Session, lang: str) -> list[list]:
    titles = {c.id: (c.title_ar if lang == "ar" else c.title_en) for c in session.exec(select(FaqCategory))}
    w = WORDS[lang]
    out = []
    for i in session.exec(select(FaqItem).order_by(FaqItem.category_id, FaqItem.created_at)):
        state = w["review"] if i.pending_review else w["initial"] if i.demo else w["approved"]
        out.append([i.id, titles.get(i.category_id, i.category_id), i.question_ar, i.answer_ar, i.question_en,
                    i.answer_en, i.source_title, i.source_title_en, i.source_url, state, i.checked_at])
    return out


def _knowledge_sheet(wb: Workbook, session: Session, lang: str, first: bool = False, rows: bool = True):
    t = TITLES[lang]
    ws = _sheet(wb, t["knowledge"], lang, [ar if lang == "ar" else en for _, ar, en, _ in KNOWLEDGE_COLUMNS],
                [width for *_, width in KNOWLEDGE_COLUMNS], first)
    data = _knowledge_rows(session, lang) if rows else []
    _rows(ws, data, wrap_from=3)
    for r in range(2, len(data) + 2):  # read-only columns, shaded
        for c in (10, 11):
            ws.cell(row=r, column=c).fill = PatternFill("solid", fgColor=SOFT)
    # The category column offers the category names (from the Categories sheet).
    cats = wb.create_sheet(t["categories"])
    cats.sheet_view.rightToLeft = lang == "ar"
    names = list(session.exec(select(FaqCategory).order_by(FaqCategory.position)))
    for r, c in enumerate(names, start=1):
        cats.cell(row=r, column=1, value=c.title_ar if lang == "ar" else c.title_en)
    cats.column_dimensions["A"].width = 30
    if names:
        check = DataValidation(type="list", formula1=f"='{cats.title}'!$A$1:$A${len(names)}", allow_blank=True)
        check.error = "اختر تصنيفًا من القائمة" if lang == "ar" else "Pick a category from the list"
        ws.add_data_validation(check)
        check.add(f"B2:B{MAX_ROWS + 1}")
    return ws


def export_workbook(session: Session, lang: str, first: Optional[date], last: Optional[date], where_cases: list,
                    where_unanswered: list, include_contact: bool = False) -> bytes:
    lang = lang if lang in ("ar", "en") else "ar"
    t, w, labels = TITLES[lang], WORDS[lang], LABELS[lang]
    now = datetime.now(timezone.utc)
    found = session.exec(select(SupportCase).where(*where_cases).order_by(SupportCase.created_at.desc())).all()
    wb = Workbook()

    # Summary
    ws = _sheet(wb, t["summary"], lang, [t["summary"], ""], [34, 22], first=True)
    span = f"{first or '…'} → {last or '…'}" if (first or last) else w["all"]
    by_status, by_type, by_close = {}, {}, {}
    overdue = 0
    for c in found:
        by_status[_status(c.status)] = by_status.get(_status(c.status), 0) + 1
        by_type[c.category or "inquiry"] = by_type.get(c.category or "inquiry", 0) + 1
        if c.closed_reason:
            by_close[c.closed_reason] = by_close.get(c.closed_reason, 0) + 1
        overdue += is_overdue(due_from(c), c.status, now)
    waiting = session.exec(select(func.count()).select_from(UnansweredQuestion)
                           .where(UnansweredQuestion.resolved == False, *where_unanswered)).one()  # noqa: E712
    live = session.exec(select(func.count()).select_from(FaqItem).where(FaqItem.pending_review == False)).one()  # noqa: E712
    review = session.exec(select(func.count()).select_from(FaqItem).where(FaqItem.pending_review == True)).one()  # noqa: E712
    lines: list[list] = [[w["period"], span], [w["made"], _local(now)], [], [w["total"], len(found)],
                         [w["overdue_now"], overdue], [], [w["by_status"], None]]
    lines += [[labels.get(k, k), v] for k, v in by_status.items()]
    lines += [[], [w["by_type"], None]] + [[labels.get(k, k), v] for k, v in by_type.items()]
    if by_close:
        lines += [[], [w["closed_by"], None]] + [[w.get(k, k), v] for k, v in by_close.items()]
    lines += [[], [w["unanswered"], waiting], [w["kn_live"], live], [w["kn_review"], review]]
    _rows(ws, lines)
    ws.auto_filter.ref = None
    for r, row in enumerate(lines, start=2):
        if len(row) == 2 and row[1] is None:
            ws.cell(row=r, column=1).font = Font(bold=True, color=INDIGO)

    # Requests
    headers, widths = CASE_HEADERS[lang], CASE_WIDTHS
    if not include_contact:
        headers, widths = headers[:-1], widths[:-1]
    ws = _sheet(wb, t["cases"], lang, headers, widths)
    rows, late_rows = [], []
    for c in found:
        late = is_overdue(due_from(c), c.status, now)
        row = [case_reference(c.id), _local(c.created_at), labels.get(c.category or "inquiry", c.category),
               labels.get(_status(c.status), _status(c.status)), w["yes"] if late else w["no"],
               _local(due_at(due_from(c))) if _status(c.status) in ("new", "in_progress") else None,
               labels.get(f"lang_{c.language}", c.language), c.question, c.summary, c.reply,
               _local(c.replied_at), c.replied_by, w.get(c.closed_reason, c.closed_reason) if c.closed_reason else None]
        if include_contact:
            row.append(c.contact)
        rows.append(row)
        if late:
            late_rows.append(len(rows) + 1)
    _rows(ws, rows, wrap_from=8)
    for r in late_rows:
        for col in range(1, len(headers) + 1):
            ws.cell(row=r, column=col).fill = PatternFill("solid", fgColor=LATE)

    # Unanswered questions
    ws = _sheet(wb, t["unanswered"], lang, UNANSWERED_HEADERS[lang], [60, 16, 17, 17, 20])
    _rows(ws, [[q.question, q.count, _local(q.first_seen), _local(q.last_seen),
                labels["resolved" if q.resolved else "pending"]]
               for q in session.exec(select(UnansweredQuestion).where(*where_unanswered)
                                     .order_by(UnansweredQuestion.count.desc(), UnansweredQuestion.last_seen.desc()))],
          wrap_from=1)

    _knowledge_sheet(wb, session, lang)
    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()


HELP = {
    "ar": [
        "كل صف سؤال واحد. اكتب السؤال والإجابة بالعربية أو بالإنجليزية أو بكليهما.",
        "التصنيف: اختره من القائمة في الخلية.",
        "المصدر: من أين جاءت الإجابة (مثل: لائحة العضوية). مطلوب.",
        "رابط المصدر اختياري، ويبدأ بـ https://",
        "اترك عمود المعرّف فارغًا للأسئلة الجديدة. الصفوف التي فيها معرّف (من ملف مصدَّر) تحدّث السؤال نفسه.",
        "عمودا الحالة وآخر تحقق للقراءة فقط ولا يُستوردان.",
        "قبل الحفظ يُنظَّف الملف وتظهر لك النتيجة: الجديد، والمكرر، وأي صف فيه مشكلة مع سببها.",
        "الأسئلة الجديدة تُحفظ بانتظار المراجعة، ولا يجيب منها المساعد حتى يعتمدها أحد الفريق.",
    ],
    "en": [
        "One question per row. Write the question and answer in Arabic, English or both.",
        "Category: pick it from the list in the cell.",
        "Source: where the answer comes from (e.g. the membership rules). Required.",
        "Source link is optional and starts with https://",
        "Leave the ID empty for new questions. Rows with an ID (from an export) update that question.",
        "Status and Last checked are read-only and not imported.",
        "Before anything is saved the file is cleaned and you see the result: new, duplicates, and any row with a problem and why.",
        "New questions are saved waiting for review: the assistant doesn't answer from them until the team approves them.",
    ],
}


def template_workbook(session: Session, lang: str) -> bytes:
    lang = lang if lang in ("ar", "en") else "ar"
    wb = Workbook()
    _knowledge_sheet(wb, session, lang, first=True, rows=False)
    help_ws = wb.create_sheet(TITLES[lang]["help"], 1)
    help_ws.sheet_view.rightToLeft = lang == "ar"
    help_ws.column_dimensions["A"].width = 110
    for r, line in enumerate(HELP[lang], start=1):
        help_ws.cell(row=r, column=1, value=f"{r}. {line}").alignment = Alignment(wrap_text=True)
    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()


# ---------- reading ----------
class ImportError_(ValueError):
    """The file can't be read at all (code for the UI)."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


@dataclass
class Row:
    number: int                       # the row number in Excel
    action: str                       # new | update | unchanged | duplicate | exists | error
    values: dict = field(default_factory=dict)
    issues: list[str] = field(default_factory=list)
    fixes: list[str] = field(default_factory=list)
    item_id: Optional[str] = None     # update / exists: the entry in the knowledge base
    existing: Optional[str] = None    # exists: that entry's question


@dataclass
class Preview:
    rows: list[Row]
    empty: int = 0

    def counts(self) -> dict:
        out = {k: 0 for k in ("new", "update", "unchanged", "duplicate", "exists", "error")}
        for r in self.rows:
            out[r.action] += 1
        return {**out, "empty": self.empty, "cleaned": sum(bool(r.fixes) for r in self.rows)}


_SPACES = re.compile(r"[ \t ​-‍﻿]+")


def _clean(value) -> tuple[Optional[str], bool]:
    """(text, changed): trims, single spaces, no blank lines at the ends or more than one in a row."""
    if value is None:
        return None, False
    if isinstance(value, (datetime, date)):
        return value.isoformat(), False
    raw = str(value)
    lines = [_SPACES.sub(" ", line).strip() for line in raw.replace("\r\n", "\n").replace("\r", "\n").split("\n")]
    text = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()
    return (text or None), text != raw.strip() or (raw != raw.strip() and bool(text))


def read_import(session: Session, data: bytes) -> Preview:
    if not data:
        raise ImportError_("empty_file")
    if len(data) > MAX_BYTES:
        raise ImportError_("too_big")
    try:
        wb = load_workbook(io.BytesIO(data), data_only=False, read_only=True)
    except Exception as exc:  # noqa: BLE001 (any unreadable file)
        raise ImportError_("not_excel") from exc
    ws, columns = None, {}
    for sheet in wb.worksheets:  # the sheet whose first row has the knowledge headers
        first = next(sheet.iter_rows(min_row=1, max_row=1, values_only=True), ())
        found = {i: HEADER_KEYS[normalize(str(v))] for i, v in enumerate(first) if v and normalize(str(v)) in HEADER_KEYS}
        if {"question_ar", "question_en"} & set(found.values()) and "source_title" in found.values():
            ws, columns = sheet, found
            break
    if ws is None:
        raise ImportError_("no_columns")

    categories = list(session.exec(select(FaqCategory)))
    by_name = {}
    for c in categories:
        for name in (c.id, c.title_ar, c.title_en):
            by_name[normalize(name)] = c
    items = list(session.exec(select(FaqItem)))
    by_id = {i.id: i for i in items}
    known = {}
    for i in items:
        for q in (i.question_ar, i.question_en):
            if q:
                known.setdefault(normalize(q), i)

    preview, seen = Preview(rows=[]), {}
    for number, values in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        if number - 1 > MAX_ROWS:
            raise ImportError_("too_many_rows")
        row = Row(number=number, action="new")
        for i, key in columns.items():
            if key in ("status", "checked_at") or i >= len(values):
                continue
            raw = values[i]
            if isinstance(raw, str) and raw.startswith("=") and len(raw) > 1:
                row.issues.append("formula")
                continue
            text, changed = _clean(raw)
            if changed:
                row.fixes.append("spaces")
            row.values[key] = text
        v = row.values
        if not any(v.get(k) for k in ("question_ar", "question_en", "answer_ar", "answer_en", "source_title")):
            preview.empty += 1
            continue
        # category: name in either language, or its ID
        cat_text = v.pop("category", None)
        cat = by_name.get(normalize(cat_text or ""))
        if cat is None:
            row.issues.append("category_missing" if not cat_text else "category_unknown")
        else:
            v["category_id"] = cat.id
            if cat_text != cat.id and cat_text not in (cat.title_ar, cat.title_en):
                row.fixes.append("category")
        if "formula" not in row.issues:  # a formula cell is the reason; it would also look empty
            if not (v.get("question_ar") or v.get("question_en")):
                row.issues.append("no_question")
            if not (v.get("answer_ar") or v.get("answer_en")):
                row.issues.append("no_answer")
            if not v.get("source_title") or len(v["source_title"]) < 2:
                row.issues.append("no_source")
        url = v.get("source_url")
        if url:
            if re.fullmatch(r"(www\.)?[\w-]+(\.[\w-]+)+(/\S*)?", url):
                v["source_url"], url = "https://" + url, "https://" + url
                row.fixes.append("link")
            if not re.fullmatch(r"https?://[^\s/$.?#][^\s]*", url):
                row.issues.append("bad_link")
        for key, limit in LIMITS.items():
            if v.get(key) and len(v[key]) > limit:
                row.issues.append(f"too_long_{key}")
        # the question's identity, for duplicates
        keys = [normalize(q) for q in (v.get("question_ar"), v.get("question_en")) if q]
        given_id = v.pop("id", None)
        if row.issues:
            row.action = "error"
        elif given_id:
            item = by_id.get(given_id)
            if item is None:
                row.action, row.issues = "error", ["unknown_id"]
            else:
                row.item_id = given_id
                row.action = "unchanged" if all(
                    (getattr(item, k) or None) == (v.get(k) or None)
                    for k in ("category_id", *LIMITS)) else "update"
        else:
            match = next((known[k] for k in keys if k in known), None)
            earlier = next((seen[k] for k in keys if k in seen), None)
            if earlier is not None:
                row.action, row.existing = "duplicate", str(earlier)
            elif match is not None:
                row.action, row.item_id, row.existing = "exists", match.id, match.question_ar or match.question_en
        if row.action in ("new", "update", "unchanged"):
            for k in keys:
                seen.setdefault(k, number)
        preview.rows.append(row)
    wb.close()
    return preview


def apply_import(session: Session, preview: Preview) -> tuple[list[FaqItem], list[FaqItem]]:
    """Saves the new rows (waiting for review) and the updates. Not committed. Returns (created, updated)."""
    created, updated = [], []
    today = date.today()
    for row in preview.rows:
        fields = {k: row.values.get(k) for k in ("category_id", *LIMITS)}
        if row.action == "new":
            item = FaqItem(**fields, checked_at=today, demo=False, pending_review=True)
            session.add(item)
            created.append(item)
        elif row.action == "update":
            item = session.get(FaqItem, row.item_id)
            for k, value in fields.items():
                setattr(item, k, value)
            item.checked_at = today
            session.add(item)
            updated.append(item)
    return created, updated
