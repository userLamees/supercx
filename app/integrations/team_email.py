"""The email the association's team receives for a request (CASE_SYNC=email).

Built from the same payload as the webhook. Arabic, right to left, in the CXA colours, with a
plain-text twin for mail apps that do not show HTML. Inline styles and tables only: mail apps
ignore stylesheets. Everything from the request is escaped.
"""
from datetime import datetime
from html import escape
from typing import Optional
from urllib.parse import quote
from zoneinfo import ZoneInfo

from .. import config

RIYADH = ZoneInfo("Asia/Riyadh")

CATEGORY = {"unanswered": "سؤال غير مجاب", "inquiry": "استفسار", "complaint": "شكوى",
            "suggestion": "مقترح", "service": "طلب خدمة"}
STATUS = {"new": "جديد", "in_progress": "قيد المعالجة", "replied": "تم الرد", "closed": "مغلق"}
LANGUAGE = {"ar": "العربية", "en": "الإنجليزية"}
EVENT = {"case.created": "طلب جديد", "case.replied": "تم الرد على طلب", "case.status": "تغيّرت حالة طلب",
         "case.follow_up": "متابعة من صاحب الطلب"}
MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر",
          "أكتوبر", "نوفمبر", "ديسمبر"]

# CXA brand tokens (static/tokens.css)
INDIGO, INK, PAPER, SURFACE, MIST, LINE, TEXT, SLATE = (
    "#3D3D96", "#23224E", "#FAF8F5", "#F3F1EC", "#EDEDF7", "#E4E1DB", "#1B1A20", "#63616E")
FONT = "'IBM Plex Sans Arabic', -apple-system, 'Segoe UI', system-ui, sans-serif"  # mail apps load no web fonts


def arabic_date(iso: Optional[str], with_time: bool = True) -> str:
    """'2026-12-14T10:34:35+00:00' -> '14 ديسمبر 2026، 1:34 م' (Riyadh time)."""
    if not iso:
        return "—"
    dt = datetime.fromisoformat(iso).astimezone(RIYADH)
    day = f"{dt.day} {MONTHS[dt.month - 1]} {dt.year}"
    if not with_time:
        return day
    hour = dt.hour % 12 or 12
    return f"{day}، {hour}:{dt.minute:02d} {'ص' if dt.hour < 12 else 'م'}"


def case_link(case_id: str) -> Optional[str]:
    base = config.PUBLIC_BASE_URL
    return f"{base}/support#cases?case={quote(case_id)}" if base else None


def build(data: dict) -> tuple[str, str, str]:
    """(subject, plain text, html) for one case event."""
    c = data["case"]
    event = EVENT.get(data["event"], "تحديث على طلب")
    category = CATEGORY.get(c["category"], c["category"])
    subject = f"{event} {c['reference']} · {category}"
    link = case_link(c["id"])
    contact = c.get("contact") or ""

    rows = [("رقم الحالة", c["reference"]), ("النوع", category),
            ("الحالة", STATUS.get(c["status"], c["status"])),
            ("وسيلة التواصل", contact or "لم يترك وسيلة تواصل"),
            ("لغة المحادثة", LANGUAGE.get(c.get("language"), c.get("language") or "—")),
            ("تاريخ الطلب", arabic_date(c.get("created_at"))),
            ("الرد المتوقع قبل", arabic_date(c.get("due_at"), with_time=False))]
    blocks = [("نص الطلب", c.get("question") or "")]
    if c.get("summary") and c["summary"] != c.get("question"):
        blocks.append(("الملخص", c["summary"]))
    if c.get("reply"):
        blocks.append(("رد الفريق", c["reply"]))
    if c.get("follow_up"):
        blocks.append(("متابعة صاحب الطلب", c["follow_up"]))

    # ---------- plain text ----------
    text = [f"{event}: {c['reference']}", ""]
    text += [f"{label}: {value}" for label, value in rows]
    for label, value in blocks:
        text += ["", f"{label}:", value]
    if link:
        text += ["", f"فتح الطلب في لوحة الموظف: {link}"]
    text += ["", "رسالة آلية من مساعد جمعية تجربة العميل. للرد على صاحب الطلب استخدم لوحة الموظف."]

    # ---------- html ----------
    def cell_value(label: str, value: str) -> str:
        if label == "وسيلة التواصل" and contact:
            href = f"mailto:{contact}" if "@" in contact else f"tel:{contact}"
            return f'<a href="{escape(href)}" style="color:{INDIGO};text-decoration:none" dir="ltr">{escape(value)}</a>'
        if label == "رقم الحالة":
            return f'<span dir="ltr" style="font-weight:700">{escape(value)}</span>'
        return escape(value)

    detail_rows = "".join(
        f'<tr><td style="padding:10px 0;border-bottom:1px solid {LINE};color:{SLATE};font-size:14px;width:38%;vertical-align:top">{escape(label)}</td>'
        f'<td style="padding:10px 0;border-bottom:1px solid {LINE};color:{TEXT};font-size:15px;vertical-align:top">{cell_value(label, value)}</td></tr>'
        for label, value in rows)
    text_blocks = "".join(
        f'<p style="margin:24px 0 8px;color:{SLATE};font-size:14px">{escape(label)}</p>'
        f'<div style="background:{SURFACE};border-radius:8px;padding:16px;color:{TEXT};font-size:16px;line-height:1.8;white-space:pre-wrap">{escape(value)}</div>'
        for label, value in blocks)
    logo = (f'<img src="{escape(config.PUBLIC_BASE_URL)}/static/brand/cxa-logo-indigo-email.png" width="160" height="34" '
            f'alt="جمعية تجربة العميل" style="display:block;border:0;width:160px;height:auto">'
            if config.PUBLIC_BASE_URL else
            f'<span style="color:{INDIGO};font-size:18px;font-weight:700">جمعية تجربة العميل</span>')
    button = (f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px"><tr>'
              f'<td style="background:{INDIGO};border-radius:8px">'
              f'<a href="{escape(link)}" style="display:inline-block;padding:12px 24px;color:#FFFFFF;font-size:15px;font-weight:700;text-decoration:none">فتح الطلب في لوحة الموظف</a>'
              f'</td></tr></table>' if link else "")

    html = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{escape(subject)}</title></head>
<body style="margin:0;padding:0;background:{PAPER}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{PAPER}" dir="rtl">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid {LINE};border-radius:14px;font-family:{FONT};text-align:right" dir="rtl">
<tr><td style="padding:24px 28px;border-bottom:1px solid {LINE}">{logo}</td></tr>
<tr><td style="padding:28px">
<span style="display:inline-block;background:{MIST};color:{INDIGO};border-radius:100px;padding:4px 12px;font-size:13px;font-weight:700">{escape(category)}</span>
<h1 style="margin:12px 0 16px;color:{INK};font-size:24px;line-height:1.4">{escape(event)}</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">{detail_rows}</table>
{text_blocks}
{button}
</td></tr>
<tr><td style="padding:16px 28px;background:{SURFACE};border-radius:0 0 14px 14px;color:{SLATE};font-size:13px;line-height:1.7">
رسالة آلية من مساعد جمعية تجربة العميل. للرد على صاحب الطلب استخدم لوحة الموظف.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>"""
    return subject, "\n".join(text), html
