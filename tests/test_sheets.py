"""Excel: the export workbook, the knowledge template, and importing the knowledge base with cleaning."""
import io
from datetime import datetime, timedelta, timezone

from openpyxl import Workbook, load_workbook
from sqlmodel import Session, select

from app.db import FaqItem, SupportCase, engine

STAFF = {"X-Support-Token": "test-token", "X-Staff-Name": "%D8%B3%D8%A7%D8%B1%D8%A9"}  # "سارة"
HEAD = ["المعرّف", "التصنيف", "السؤال بالعربية", "الإجابة بالعربية", "السؤال بالإنجليزية", "الإجابة بالإنجليزية",
        "المصدر", "المصدر بالإنجليزية", "رابط المصدر"]


def xlsx(rows, head=HEAD) -> bytes:
    wb = Workbook()
    ws = wb.active
    ws.append(head)
    for row in rows:
        ws.append(row)
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()


def category(client):
    return client.get("/api/faq").json()[0]["title"]["ar"]


def send(client, data, apply=False):
    return client.post(f"/api/staff/faq-items/import?apply={str(apply).lower()}", content=data, headers=STAFF)


def open_book(r):
    assert r.status_code == 200, r.text
    assert r.headers["content-type"].startswith("application/vnd.openxmlformats")
    return load_workbook(io.BytesIO(r.content))


# ---------- export ----------
def test_export_workbook_has_four_sheets_right_to_left(client):
    client.post("/api/support-cases", json={"question": "=HYPERLINK(\"x\")", "language": "ar", "anonymous": True,
                                            "category": "inquiry"})
    wb = open_book(client.get("/api/staff/export.xlsx", headers=STAFF))
    assert wb.sheetnames[:4] == ["الملخص", "الطلبات", "أسئلة بلا إجابة", "قاعدة المعرفة"]
    cases = wb["الطلبات"]
    assert cases.sheet_view.rightToLeft and cases.freeze_panes == "A2" and cases.auto_filter.ref
    assert cases.cell(2, 8).value.startswith("=") and cases.cell(2, 8).data_type == "s"  # stays text, never a formula
    assert isinstance(cases.cell(2, 2).value, datetime)  # a real date
    assert "التواصل" not in [c.value for c in cases[1]]  # contact only on request


def test_contact_only_when_asked_and_overdue_rows_are_marked(client):
    r = client.post("/api/support-cases", json={"question": "سؤال", "language": "ar", "category": "inquiry",
                                                "contact": "member@example.com"})
    with Session(engine) as s:
        row = s.get(SupportCase, r.json()["id"])
        row.created_at = datetime.now(timezone.utc) - timedelta(days=10)
        s.add(row); s.commit()
    wb = open_book(client.get("/api/staff/export.xlsx?contact=true&lang=en", headers=STAFF))
    cases = wb["Requests"]
    head = [c.value for c in cases[1]]
    assert head[-1] == "Contact" and cases.cell(2, len(head)).value == "member@example.com"
    assert cases.cell(2, 5).value == "Yes" and cases.cell(2, 1).fill.fgColor.rgb.endswith("F7E8E8")
    log = client.get("/api/audit-log", headers=STAFF).json()
    assert log[0]["action"] == "export.workbook" and log[0]["summary"] == "with contact"


def test_export_needs_staff(client):
    assert client.get("/api/staff/export.xlsx").status_code == 401
    assert client.get("/api/staff/faq-items/template.xlsx").status_code == 401
    assert client.post("/api/staff/faq-items/import", content=b"x").status_code == 401


# ---------- template ----------
def test_template_has_the_columns_a_category_list_and_help(client):
    wb = open_book(client.get("/api/staff/faq-items/template.xlsx", headers=STAFF))
    ws = wb["قاعدة المعرفة"]
    assert ws.max_row == 1 and ws.cell(1, 3).value == "السؤال بالعربية"
    assert ws.data_validations.dataValidation[0].formula1.startswith("='التصنيفات'")
    assert "طريقة التعبئة" in wb.sheetnames


# ---------- import ----------
def test_preview_cleans_and_explains_each_row(client):
    cat = category(client)
    existing = client.get("/api/faq").json()[0]["items"][0]["question"]["ar"]
    data = xlsx([
        [None, f"  {cat} ", "  كيف   أجدد عضويتي؟ ", "من صفحة العضويات.\n\n\n\nبسهولة", None, None, "لائحة العضوية", None, "cxa.sa/membership"],
        [None, cat, "كيف اجدد عضويتي", "مكرر في الملف", None, None, "لائحة", None, None],          # same question, other spelling
        [None, cat, existing.replace("أ", "ا"), "موجود", None, None, "لائحة", None, None],         # already in the knowledge base
        [None, "تصنيف غير موجود", "سؤال", None, None, None, None, None, "ليس رابطًا"],             # many problems
        [None, cat, "=1+1", "إجابة", None, None, "لائحة", None, None],                             # a formula
        [None, None, None, None, None, None, None, None, None],                                     # empty
        ["no-such-id", cat, "سؤال قديم", "إجابة", None, None, "لائحة", None, None],
    ])
    r = send(client, data)
    assert r.status_code == 200, r.text
    out = r.json()
    assert out["counts"] == {"new": 1, "update": 0, "unchanged": 0, "duplicate": 1, "exists": 1, "error": 3,
                             "empty": 1, "cleaned": 1}
    rows = {row["row"]: row for row in out["rows"]}
    assert rows[2]["action"] == "new" and set(rows[2]["fixes"]) == {"spaces", "link"}
    assert rows[3]["action"] == "duplicate" and rows[3]["existing"] == "2"
    assert rows[4]["action"] == "exists" and rows[4]["existing"] == existing
    assert set(rows[5]["issues"]) == {"category_unknown", "no_answer", "no_source", "bad_link"}
    assert rows[6]["issues"] == ["formula"]
    assert rows[8]["issues"] == ["unknown_id"]
    with Session(engine) as s:  # a preview saves nothing
        assert not s.exec(select(FaqItem).where(FaqItem.pending_review == True)).all()  # noqa: E712


def test_apply_saves_new_entries_waiting_for_review(client):
    cat = category(client)
    before = len(client.get("/api/faq").json()[0]["items"])
    r = send(client, xlsx([[None, cat, "  هل توجد عضوية للطلاب؟ ", "نعم،  بخصم.", None, None, "لائحة العضوية", None,
                            "https://cxa.sa/membership"]]), apply=True)
    assert r.status_code == 200 and r.json()["saved"] == {"created": 1, "updated": 0}
    with Session(engine) as s:
        item = s.exec(select(FaqItem).where(FaqItem.pending_review == True)).one()  # noqa: E712
        assert item.question_ar == "هل توجد عضوية للطلاب؟" and item.answer_ar == "نعم، بخصم."
    assert len(client.get("/api/faq").json()[0]["items"]) == before  # not public yet
    admin = [i for i in client.get("/api/staff/faq-items", headers=STAFF).json() if i["id"] == item.id][0]
    assert admin["pending_review"] and admin["demo"]  # shown as waiting for approval
    assert client.post(f"/api/staff/faq-items/{item.id}/approve", headers=STAFF).status_code == 200
    assert len(client.get("/api/faq").json()[0]["items"]) == before + 1
    assert client.get("/api/audit-log", headers=STAFF).json()[1]["action"] == "faq.import"


def test_exported_knowledge_can_be_edited_and_imported_back(client):
    wb = open_book(client.get("/api/staff/export.xlsx", headers=STAFF))
    ws = wb["قاعدة المعرفة"]
    first_id = ws.cell(2, 1).value
    ws.cell(2, 4).value = "إجابة محدّثة من Excel."
    out = io.BytesIO()
    wb.save(out)
    r = send(client, out.getvalue(), apply=True)
    counts = r.json()["counts"]
    assert counts["update"] == 1 and counts["new"] == 0 and counts["error"] == 0 and counts["unchanged"] >= 1
    with Session(engine) as s:
        item = s.get(FaqItem, first_id)
        assert item.answer_ar == "إجابة محدّثة من Excel." and not item.pending_review  # edits apply directly


def test_unreadable_files_get_a_reason(client):
    assert send(client, b"").json()["detail"]["code"] == "empty_file"
    assert send(client, b"not a spreadsheet").json()["detail"]["code"] == "not_excel"
    assert send(client, xlsx([["a", "b"]], head=["x", "y"])).json()["detail"]["code"] == "no_columns"
    english = xlsx([[None, "memberships", "How do I renew?", "From the membership page.", None, None, "Rules", None, None]],
                   head=["ID", "Category", "Question", "Answer", "x", "y", "Source", "z", "Source link"])
    out = send(client, english).json()  # English headers are understood
    assert out["counts"]["new"] + out["counts"]["exists"] == 1 and out["counts"]["error"] == 0
