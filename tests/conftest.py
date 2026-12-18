import os
import sys
from pathlib import Path

# Isolated test database and offline membership data.
os.environ["DATABASE_URL"] = "sqlite:///./test_supercx.db"
os.environ["MEMBERSHIP_API_URL"] = "http://127.0.0.1:9/unreachable"
os.environ["SUPPORT_TOKEN"] = "test-token"
os.environ["ALLOW_SUPPORT_TOKEN"] = "true"  # the suite drives the API with the admin key; off in real use
os.environ["FOLLOW_UP_EMAILS"] = "false"  # tests that need the received/late emails turn them on
os.environ["OPENAI_API_KEY"] = ""
# Real staff accounts from Replit Secrets must not leak into tests: each test that needs an
# admin creates its own. (With them set, 5 staff-account tests found an extra admin.)
os.environ["STAFF_ADMIN_EMAIL"] = ""
os.environ["STAFF_ADMIN_PASSWORD"] = ""
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402


@pytest.fixture(autouse=True)
def _fresh_limits():
    """Per-address limits are in memory: each test starts with none used."""
    from app import cases
    for limit in (cases.create_limit, cases.code_send_limit, cases.recent_creates):
        limit.reset()
    yield


@pytest.fixture()
def client():
    from sqlmodel import SQLModel
    from app.db import engine
    from main import app
    from sqlalchemy import text
    SQLModel.metadata.drop_all(engine)
    with engine.begin() as conn:  # forget the schema version too, so startup migrates from scratch
        conn.execute(text("DROP TABLE IF EXISTS alembic_version"))
    with TestClient(app) as c:  # startup runs the migrations
        yield c


@pytest.fixture()
def email_otp(monkeypatch):
    """Email provider 'configured', with delivery captured instead of sent."""
    from app import config, otp
    monkeypatch.setattr(config, "SMTP_HOST", "smtp.example.com")
    monkeypatch.setattr(config, "SMTP_FROM", "noreply@example.com")
    sent = []
    monkeypatch.setitem(otp.SENDERS, "email", lambda to, code, lang: sent.append((to, code, lang)))
    return sent


@pytest.fixture()
def verify(client, email_otp):
    """Sends a real code to `email` and checks it, as the visitor would. Returns the response."""
    def run(email, arabic_digits=False):
        assert client.post("/api/verify/send", json={"email": email}).status_code == 200
        code = email_otp[-1][1]
        if arabic_digits:
            code = code.translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))
        return client.post("/api/verify/check", json={"email": email, "code": code})
    return run


def pytest_sessionfinish(session, exitstatus):
    from app.db import engine
    engine.dispose()  # Windows: close the DB connection before deleting the file
    try:
        Path("test_supercx.db").unlink(missing_ok=True)
    except PermissionError:
        pass
