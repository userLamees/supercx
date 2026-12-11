"""Sends plain-text email for the whole app: verification codes, reply notifications and
requests forwarded to the team inbox.

Two ways, picked from the settings:
- Brevo's HTTPS API when BREVO_API_KEY is set (free plan: 300 emails a day). It goes over
  port 443, so it works on hosts that block outbound SMTP.
- SMTP otherwise (SMTP_HOST ...), e.g. Gmail with an app password or Brevo's SMTP relay.
"""
import logging
import smtplib
from email.message import EmailMessage
from email.utils import formataddr

import httpx

from . import config

log = logging.getLogger(__name__)

BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def sender() -> str:
    return config.MAIL_FROM or config.SMTP_FROM


def provider() -> str:
    """'brevo' | 'smtp' | '' (not configured: the app simulates sending)."""
    if config.BREVO_API_KEY and sender():
        return "brevo"
    if config.SMTP_HOST and sender():
        return "smtp"
    return ""


def configured() -> bool:
    return bool(provider())


def send(to: str, subject: str, body: str) -> None:
    """Raises on any failure, so callers can report it."""
    if provider() == "brevo":
        _send_brevo(to, subject, body)
    else:
        _send_smtp(to, subject, body)


def _send_brevo(to: str, subject: str, body: str) -> None:
    response = httpx.post(BREVO_URL, timeout=15, headers={"api-key": config.BREVO_API_KEY, "accept": "application/json"},
                          json={"sender": {"name": config.MAIL_FROM_NAME, "email": sender()},
                                "to": [{"email": to}], "subject": subject, "textContent": body})
    if response.is_error:
        # Brevo explains the problem (unverified sender, bad key, daily limit); show it in the logs.
        try:
            reason = (response.json() or {}).get("message", "")
        except ValueError:
            reason = response.text[:200]
        log.warning("Brevo refused the email (HTTP %s): %s", response.status_code, reason)
    response.raise_for_status()


def _send_smtp(to: str, subject: str, body: str) -> None:
    msg = EmailMessage()
    msg["Subject"], msg["From"], msg["To"] = subject, formataddr((config.MAIL_FROM_NAME, sender())), to
    msg.set_content(body)
    smtp_cls = smtplib.SMTP_SSL if config.SMTP_SSL else smtplib.SMTP
    with smtp_cls(config.SMTP_HOST, config.SMTP_PORT, timeout=15) as smtp:
        if not config.SMTP_SSL:
            smtp.starttls()
        if config.SMTP_USERNAME:
            smtp.login(config.SMTP_USERNAME, config.SMTP_PASSWORD)
        smtp.send_message(msg)
