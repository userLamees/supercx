"""Runtime settings, read from environment variables (Replit Secrets)."""
import os
from dotenv import load_dotenv

load_dotenv()  # reads .env locally; on Replit the values come from Secrets

MEMBERSHIP_API_URL = os.getenv("MEMBERSHIP_API_URL", "https://cxa.sa/api/MemberShip/public")
MEMBERSHIP_PAGE_URL = os.getenv("MEMBERSHIP_PAGE_URL", "https://cxa.sa/membership")
MEMBERSHIP_CACHE_SECONDS = int(os.getenv("MEMBERSHIP_CACHE_SECONDS", "3600"))
# Date the bundled fixture copy was taken from the live API (shown as "last verified").
FIXTURE_CHECKED_AT = os.getenv("FIXTURE_CHECKED_AT", "2026-11-11")

# Replit Postgres sets DATABASE_URL automatically; SQLite is the local fallback.
def normalize_database_url(url: str) -> str:
    """Replit/Heroku-style "postgres://" -> "postgresql+psycopg2://". The driver is named because
    SQLAlchemy 2.1 picks psycopg 3 for a bare "postgresql://", and requirements install psycopg2."""
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg2://" + url[len(prefix):]
    return url


DATABASE_URL = normalize_database_url(os.getenv("DATABASE_URL", "sqlite:///./supercx.db"))

# The assistant's display name (persona is the name and avatar only; the agent's wording is unchanged).
ASSISTANT_NAME_AR = os.getenv("ASSISTANT_NAME_AR", "مشاري")
ASSISTANT_NAME_EN = os.getenv("ASSISTANT_NAME_EN", "Mishari")

# Shared token for the staff dashboard. Set it in Replit Secrets; there is no
# default in code. If unset, every staff endpoint returns 401.
SUPPORT_TOKEN = os.getenv("SUPPORT_TOKEN", "")

# Unanswered questions asked at least this many times count as "high frequency".
HIGH_FREQUENCY_THRESHOLD = int(os.getenv("HIGH_FREQUENCY_THRESHOLD", "10"))

# Staff dashboard alerts.
ALERT_COMPLAINTS_PER_WEEK = int(os.getenv("ALERT_COMPLAINTS_PER_WEEK", "3"))  # complaints in 7 days that trigger an alert

# Expected reply time shown to visitors ("within two business days"). A demo assumption until
# the association confirms it. Saudi weekend (Friday, Saturday) does not count.
REPLY_BUSINESS_DAYS = int(os.getenv("REPLY_BUSINESS_DAYS", "2"))
# A replied request closes on its own after this many days with no word from the visitor (0: never).
AUTO_CLOSE_DAYS = int(os.getenv("AUTO_CLOSE_DAYS", "7"))
# Public "track your request": failed attempts allowed per 15 minutes.
TRACK_MAX_FAILURES_PER_IP = int(os.getenv("TRACK_MAX_FAILURES_PER_IP", "10"))
TRACK_MAX_FAILURES_PER_CASE = int(os.getenv("TRACK_MAX_FAILURES_PER_CASE", "5"))
# Per IP address (not per device: people behind one office or mobile network share an address),
# per 15 minutes: new requests to the team, and verification codes sent to any email.
CASES_PER_IP = max(1, int(os.getenv("CASES_PER_IP", "20")))
VERIFY_SENDS_PER_IP = max(1, int(os.getenv("VERIFY_SENDS_PER_IP", "20")))
# How many proxies in front of the app append to X-Forwarded-For. The visitor's address is that many
# entries from the right, where a visitor cannot write. 0 keeps uvicorn's choice (the leftmost entry,
# which a visitor can fake). The number to use is logged once at the first request (see main.py).
TRUSTED_PROXY_HOPS = max(0, int(os.getenv("TRUSTED_PROXY_HOPS", "0")))

# Verification codes (OTP), sent by email. With no email provider, verification is unavailable.
OTP_SECRET = os.getenv("OTP_SECRET", "")            # HMAC key for stored hashes; random per process if unset
SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", "") or SMTP_USERNAME
SMTP_SSL = os.getenv("SMTP_SSL", "false").lower() == "true"  # true for port 465; otherwise STARTTLS
# Email through Brevo's HTTPS API (used instead of SMTP when set; works where SMTP ports are blocked).
BREVO_API_KEY = os.getenv("BREVO_API_KEY", "").strip()
# Sender of every email (a sender verified in Brevo, or the SMTP account's address).
MAIL_FROM = os.getenv("MAIL_FROM", "").strip()   # if unset, SMTP_FROM is used
MAIL_FROM_NAME = os.getenv("MAIL_FROM_NAME", "").strip() or "جمعية تجربة العميل"

# Notifications to the visitor when the team replies (same email settings as above).
# Without a provider, messages go to a demo outbox that staff can read; nothing is sent.
NOTIFY_ON_REPLY = os.getenv("NOTIFY_ON_REPLY", "true").lower() == "true"
# Public address of the app, used in the link inside the message (e.g. https://supercx.replit.app).
# If unset, the address of the staff request that saved the reply is used.
# Running on Replit (workspace or deployment): Replit sets these.
ON_REPLIT = bool(os.getenv("REPL_ID") or os.getenv("REPLIT_DEPLOYMENT"))
_REPLIT_DOMAIN = (os.getenv("REPLIT_DOMAINS", "").split(",")[0] or os.getenv("REPLIT_DEV_DOMAIN", "")).strip()
PUBLIC_BASE_URL = (os.getenv("PUBLIC_BASE_URL", "") or (f"https://{_REPLIT_DOMAIN}" if _REPLIT_DOMAIN else "")).rstrip("/")

# Staff accounts. The first admin is created at startup from these when no account exists yet.
STAFF_ADMIN_EMAIL = os.getenv("STAFF_ADMIN_EMAIL", "").strip().lower()
STAFF_ADMIN_PASSWORD = os.getenv("STAFF_ADMIN_PASSWORD", "")
STAFF_ADMIN_NAME = os.getenv("STAFF_ADMIN_NAME", "مدير النظام")
STAFF_SESSION_HOURS = int(os.getenv("STAFF_SESSION_HOURS", "12"))
STAFF_MIN_PASSWORD = int(os.getenv("STAFF_MIN_PASSWORD", "10"))
# The shared SUPPORT_TOKEN as an admin key is off: staff sign in with their own account (the first
# admin comes from STAFF_ADMIN_EMAIL / STAFF_ADMIN_PASSWORD). Set to true only for scripts or recovery.
ALLOW_SUPPORT_TOKEN = os.getenv("ALLOW_SUPPORT_TOKEN", "false").lower() == "true"

# Member registry used after verification: demo (data/members_demo.json), file (MEMBERS_FILE),
# or api (the association's lookup endpoint, see app/integrations/members.py for the contract).
MEMBERS_FILE = os.getenv("MEMBERS_FILE", "")
MEMBER_REGISTRY = os.getenv("MEMBER_REGISTRY", "file" if MEMBERS_FILE else "demo").strip().lower()
MEMBER_REGISTRY_URL = os.getenv("MEMBER_REGISTRY_URL", "").strip()
MEMBER_REGISTRY_TOKEN = os.getenv("MEMBER_REGISTRY_TOKEN", "")
MEMBER_REGISTRY_TIMEOUT = float(os.getenv("MEMBER_REGISTRY_TIMEOUT", "10"))

# Support cases sent on to the association's system: off, demo (kept in an outbox staff can read),
# webhook (signed JSON POST), or email (to a team inbox, via the email settings above).
CASE_SYNC = os.getenv("CASE_SYNC", "demo").strip().lower()
CASE_WEBHOOK_URL = os.getenv("CASE_WEBHOOK_URL", "").strip()
CASE_WEBHOOK_SECRET = os.getenv("CASE_WEBHOOK_SECRET", "")   # HMAC-SHA256 key for X-SuperCX-Signature
CASE_EMAIL_TO = os.getenv("CASE_EMAIL_TO", "").strip()

# Daily email to the team listing requests past the expected reply time (business days, Riyadh time).
# Sent once a day at OVERDUE_DIGEST_HOUR, only when there is something overdue, to TEAM_ALERT_EMAIL
# (or CASE_EMAIL_TO when unset). Needs the email settings above.
OVERDUE_DIGEST = os.getenv("OVERDUE_DIGEST", "true").lower() == "true"
OVERDUE_DIGEST_HOUR = int(os.getenv("OVERDUE_DIGEST_HOUR", "8"))
TEAM_ALERT_EMAIL = os.getenv("TEAM_ALERT_EMAIL", "").strip()
# While a request waits (app/followup.py): "received" and "late" emails to the visitor, and the
# admins' email about requests still unanswered this many business days after the due date (0 = off).
FOLLOW_UP_EMAILS = os.getenv("FOLLOW_UP_EMAILS", "true").lower() == "true"
ESCALATE_AFTER_DAYS = int(os.getenv("ESCALATE_AFTER_DAYS", "2"))

# AI agent settings
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4.1-mini")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small")
CHROMA_DIR = os.getenv("CHROMA_DIR", "./chroma_db")
# "auto": Chroma if langchain-chroma is installed, otherwise the in-memory store (Replit).
VECTOR_STORE = os.getenv("VECTOR_STORE", "auto")
RAG_TOP_K = int(os.getenv("RAG_TOP_K", "4"))              # FAQ entries retrieved per question
RAG_MIN_SCORE = float(os.getenv("RAG_MIN_SCORE", "0.30"))  # below this similarity a match is ignored (tuned in evaluation)


# Voice: speech-to-text (microphone) and text-to-speech ("Listen"). Same key as the agent.
OPENAI_STT_MODEL = os.getenv("OPENAI_STT_MODEL", "gpt-4o-mini-transcribe")
OPENAI_TTS_MODEL = os.getenv("OPENAI_TTS_MODEL", "gpt-4o-mini-tts")
OPENAI_TTS_VOICE = os.getenv("OPENAI_TTS_VOICE", "coral")

# Without a key, the app falls back to the rule-based agent (tests and offline demo).
AGENT_ENABLED = bool(OPENAI_API_KEY)