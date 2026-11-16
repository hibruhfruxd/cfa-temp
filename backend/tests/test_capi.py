import copy
import hashlib
import json

import pytest

from app.models import ConversionEvent, DEFAULT_EVENT_MAPPING, TrackingIntegration
from app.services.embed import build_capi_event

GRAPH_PREFIX = "https://graph.facebook.com/v19.0/"


def _booking_with_meta(client, db, published_form, org_and_token, mapping=None, capi_token="EAAB-test-token"):
    org, _token = org_and_token
    meta = TrackingIntegration(
        organization_id=org.id,
        provider="meta",
        pixel_id="1234567890123456",
        capi_token=capi_token,
        event_mapping=mapping or copy.deepcopy(DEFAULT_EVENT_MAPPING),
        pixel_mode="host_page",
    )
    db.add(meta)
    db.commit()

    session = client.post(
        "/api/v1/public/sessions",
        json={
            "form": published_form.slug,
            "host_page_url": "https://customer.com/landing?utm_source=facebook&fbclid=IwAR999",
        },
    ).json()
    client.post(
        f"/api/v1/public/sessions/{session['session_id']}/submit",
        json={
            "answers": {"q_budget": "Rs 30,000+", "q_timeline": "Within 30 days", "q_need": "Yes"},
            "email": "riya@brandlane.in",
            "phone": "+91 98765 43210",
            "name": "Riya Sharma",
            "fbp": "fb.1.111.222",
            "fbc": "fb.1.333.444.IwAR999",
        },
    )
    booking = client.post(
        "/api/v1/public/bookings",
        json={"session_id": session["session_id"], "start_time": "2026-11-18T12:30:00", "email": "riya@brandlane.in"},
    )
    assert booking.status_code == 201
    return booking.json()


def test_build_capi_event_uses_host_page_and_host_attribution():
    payload = build_capi_event(
        event_name="QualifiedBooking",
        event_id="cfa_booking_abc123",
        event_source_url="https://customer.com/landing?utm_source=facebook&fbclid=IwAR999",
        email="Riya@Brandlane.in",
        phone="+91 98765 43210",
        fbp="fb.1.111.222",
        fbc="fb.1.333.444.IwAR999",
        utm_source="facebook",
        utm_campaign="retargeting_nov",
    )
    assert payload["event_source_url"] == "https://customer.com/landing?utm_source=facebook&fbclid=IwAR999"
    assert payload["event_name"] == "QualifiedBooking"
    assert payload["event_id"] == "cfa_booking_abc123"
    assert payload["action_source"] == "website"
    assert payload["user_data"]["em"] == [hashlib.sha256("riya@brandlane.in".encode()).hexdigest()]
    assert payload["user_data"]["ph"] == [hashlib.sha256("919876543210".encode()).hexdigest()]
    assert payload["user_data"]["fbp"] == "fb.1.111.222"
    assert payload["user_data"]["fbc"] == "fb.1.333.444.IwAR999"
    assert payload["custom_data"] == {"utm_source": "facebook", "utm_campaign": "retargeting_nov"}


def test_booking_sends_capi_to_meta_with_token_in_body(client, db, published_form, org_and_token, monkeypatch):
    calls = []

    class FakeResponse:
        status_code = 200

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, url, json=None, **kwargs):
            calls.append((url, json))
            return FakeResponse()

    monkeypatch.setattr("app.services.capi.httpx.AsyncClient", FakeClient)
    result = _booking_with_meta(client, db, published_form, org_and_token)

    assert len(calls) == 1
    url, body = calls[0]
    assert url == f"{GRAPH_PREFIX}1234567890123456/events"
    assert body["access_token"] == "EAAB-test-token"
    assert "access_token" not in url
    events = body["data"]
    assert len(events) == 1
    assert events[0]["event_name"] == "QualifiedBooking"
    assert events[0]["event_source_url"] == "https://customer.com/landing?utm_source=facebook&fbclid=IwAR999"
    assert events[0]["user_data"]["fbc"] == "fb.1.333.444.IwAR999"

    ledger = db.query(ConversionEvent).filter(ConversionEvent.booking_id == result["booking_id"]).one()
    assert ledger.capi_status == "sent"


def test_disabled_qualified_booking_never_reaches_capi(client, db, published_form, org_and_token, monkeypatch):
    mapping = copy.deepcopy(DEFAULT_EVENT_MAPPING)
    mapping["QualifiedBooking"] = {"meta_event": "QualifiedBooking", "enabled": False}

    async def must_not_send(*args, **kwargs):
        raise AssertionError("CAPI must not be attempted when QualifiedBooking is disabled")

    class ExplodingClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, *args, **kwargs):
            raise AssertionError("CAPI must not be attempted when QualifiedBooking is disabled")

    monkeypatch.setattr("app.services.capi.httpx.AsyncClient", ExplodingClient)
    result = _booking_with_meta(client, db, published_form, org_and_token, mapping=mapping)

    ledger = db.query(ConversionEvent).filter(ConversionEvent.booking_id == result["booking_id"]).one()
    assert ledger.capi_status == "skipped"
    assert ledger.pixel_status == "skipped"


def test_booking_without_capi_token_skips_send(client, db, published_form, org_and_token):
    result = _booking_with_meta(client, db, published_form, org_and_token, capi_token=None)
    ledger = db.query(ConversionEvent).filter(ConversionEvent.booking_id == result["booking_id"]).one()
    assert ledger.capi_status == "skipped"
