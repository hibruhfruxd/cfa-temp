import os
import sys
from pathlib import Path

import pytest

BACKEND_ROOT = Path(__file__).resolve().parent.parent

_tmp_db = BACKEND_ROOT / "test_calforads.db"
if _tmp_db.exists():
    _tmp_db.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db}"
os.environ["SECRET_KEY"] = "test-secret-key"

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402

cfg = Config(str(BACKEND_ROOT / "alembic.ini"))
cfg.set_main_option("script_location", str(BACKEND_ROOT / "alembic"))
command.upgrade(cfg, "head")

sys.path.insert(0, str(BACKEND_ROOT))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.database import SessionLocal  # noqa: E402
from app.models import (  # noqa: E402
    DEFAULT_EVENT_MAPPING,
    AllowedDomain,
    Booking,
    ConversionEvent,
    Form,
    FormSession,
    Lead,
    LeadSource,
    EmbedInstallation,
    Organization,
    OrganizationMember,
    TrackingIntegration,
    User,
)
from app.security import hash_password, new_booking_token  # noqa: E402


@pytest.fixture(scope="session")
def client():
    return TestClient(app)


@pytest.fixture()
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


import uuid

def _create_org_with_user(db, email=None, role="owner"):
    email = email or f"owner-{uuid.uuid4().hex[:10]}@example.com"
    org = Organization(name="Nexara Works")
    db.add(org)
    db.flush()
    user = User(email=email, name="Owner One", password_hash=hash_password("Sup3rSecret!"))
    db.add(user)
    db.flush()
    db.add(OrganizationMember(organization_id=org.id, user_id=user.id, role=role))
    db.commit()
    return org, user


@pytest.fixture()
def org_and_token(client, db):
    org, user = _create_org_with_user(db)
    resp = client.post("/api/v1/auth/login", json={"email": user.email, "password": "Sup3rSecret!"})
    return org, resp.json()["access_token"]


@pytest.fixture()
def published_form(db, org_and_token):
    org, _token = org_and_token
    form = Form(
        organization_id=org.id,
        name="Agency discovery",
        slug=f"agency-discovery-{org.id[:8]}",
        status="published",
    )
    db.add(form)
    db.commit()
    db.refresh(form)
    return form


@pytest.fixture(autouse=True)
def _clean_tables(db):
    yield
    # Keep the shared file DB tidy between tests.
    for model in (
        ConversionEvent,
        Booking,
        LeadSource,
        Lead,
        FormSession,
        TrackingIntegration,
        AllowedDomain,
        EmbedInstallation,
    ):
        db.query(model).delete()
    db.commit()
