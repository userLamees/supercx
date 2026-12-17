"""The email the visitor receives when the team replies to their request.

It says a reply is waiting and carries one button that opens the request directly (the link holds a
one-off key, see notify.py). It never contains the reply, the request text or the tracking code, so a
forwarded or misdirected email reveals nothing. Arabic (right to left) or English, in the CXA colours,
with a plain-text twin. Inline styles and tables only: mail apps ignore stylesheets.
"""
from html import escape

from . import config
from .integrations.team_email import FONT, INDIGO, INK, LINE, MIST, PAPER, SLATE, SURFACE, TEXT

LINK_DAYS = 30  # how long the button in one email keeps working

TEXT_BY_LANG = {
    "ar": {
        "dir": "rtl", "align": "right",
        "subject": "لديك رد جديد على طلبك {ref}",
        "tag": "تم الرد على طلبك",
        "title": "لديك رد جديد من فريق الجمعية",
        "intro": "رد فريق جمعية تجربة العميل على طلبك رقم {ref}. اضغط الزر لقراءة الرد كاملًا، ويمكنك بعدها تقييمه أو كتابة متابعة إن احتجت.",
        "button": "اقرأ الرد",
        "ref_label": "رقم الطلب",
        "privacy": "لا تحتوي هذه الرسالة على نص الرد حفاظًا على خصوصيتك.",
        "expiry": "الزر خاص بك ويعمل لمدة {days} يومًا، فلا تُعِد توجيه هذه الرسالة لأحد.",
        "footer": "رسالة آلية من جمعية تجربة العميل. إن واجهتك مشكلة في فتح الرد، تواصل معنا واذكر رقم الطلب.",
        "brand": "جمعية تجربة العميل",
        "text_link": "لقراءة الرد افتح الرابط:",
    },
    "en": {
        "dir": "ltr", "align": "left",
        "subject": "You have a new reply on your request {ref}",
        "tag": "Your request was answered",
        "title": "You have a new reply from the team",
        "intro": "The Customer Experience Association team replied to your request {ref}. Press the button to read the full reply; you can then rate it or write a follow-up if you need to.",
        "button": "Read the reply",
        "ref_label": "Request number",
        "privacy": "This email doesn't include the reply itself, to protect your privacy.",
        "expiry": "The button is personal to you and works for {days} days, so please don't forward this email.",
        "footer": "Automated message from the Customer Experience Association. If you can't open the reply, contact us and mention the request number.",
        "brand": "Customer Experience Association",
        "text_link": "To read the reply, open this link:",
    },
}


def language(lang: str) -> str:
    return lang if lang in TEXT_BY_LANG else "ar"


def subject(lang: str, ref: str) -> str:
    return TEXT_BY_LANG[language(lang)]["subject"].format(ref=ref)


def plain_text(lang: str, ref: str, link: str) -> str:
    t = TEXT_BY_LANG[language(lang)]
    return "\n\n".join([
        t["title"],
        t["intro"].format(ref=ref),
        f"{t['text_link']}\n{link}",
        f"{t['privacy']} {t['expiry'].format(days=LINK_DAYS)}",
        t["footer"],
    ])


def html(lang: str, ref: str, link: str) -> str:
    t = TEXT_BY_LANG[language(lang)]
    d, align = t["dir"], t["align"]
    logo = (f'<img src="{escape(config.PUBLIC_BASE_URL)}/static/brand/cxa-logo-indigo-email.png" width="160" height="34" '
            f'alt="{escape(t["brand"])}" style="display:block;border:0;width:160px;height:auto">'
            if config.PUBLIC_BASE_URL else
            f'<span style="color:{INDIGO};font-size:18px;font-weight:700">{escape(t["brand"])}</span>')
    return f"""<!doctype html>
<html lang="{language(lang)}" dir="{d}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{escape(subject(lang, ref))}</title></head>
<body style="margin:0;padding:0;background:{PAPER}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{PAPER}" dir="{d}">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid {LINE};border-radius:14px;font-family:{FONT};text-align:{align}" dir="{d}">
<tr><td style="padding:24px 28px;border-bottom:1px solid {LINE}">{logo}</td></tr>
<tr><td style="padding:32px 28px 8px">
<span style="display:inline-block;background:{MIST};color:{INDIGO};border-radius:100px;padding:4px 12px;font-size:13px;font-weight:700">{escape(t["tag"])}</span>
<h1 style="margin:14px 0 12px;color:{INK};font-size:24px;line-height:1.4">{escape(t["title"])}</h1>
<p style="margin:0;color:{TEXT};font-size:16px;line-height:1.9">{escape(t["intro"].format(ref=ref))}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0 0;background:{SURFACE};border-radius:8px"><tr>
<td style="padding:10px 16px;color:{SLATE};font-size:14px">{escape(t["ref_label"])}</td>
<td style="padding:10px 16px;color:{INK};font-size:16px;font-weight:700;direction:ltr">{escape(ref)}</td>
</tr></table>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px"><tr>
<td style="background:{INDIGO};border-radius:8px">
<a href="{escape(link)}" style="display:inline-block;padding:14px 32px;color:#FFFFFF;font-size:16px;font-weight:700;text-decoration:none">{escape(t["button"])}</a>
</td></tr></table>
</td></tr>
<tr><td style="padding:16px 28px 28px;color:{SLATE};font-size:13px;line-height:1.8">
{escape(t["privacy"])}<br>{escape(t["expiry"].format(days=LINK_DAYS))}
</td></tr>
<tr><td style="padding:16px 28px;background:{SURFACE};border-radius:0 0 14px 14px;color:{SLATE};font-size:13px;line-height:1.7">
{escape(t["footer"])}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>"""
