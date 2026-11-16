import hashlib
from datetime import datetime

from app.models import Booking, ConversionEvent, Lead, Organization


def _expected_event_id(booking_id: str) -> str:
    return f"cfa_booking_{hashlib.sha256(booking_id.encode()).hexdigest()[:16]}"


def _qualified_booking(client, db, published_form):
    session = client.post(
        "/api/v1/public/sessions",
        json={"form": published_form.slug, "host_page_url": "https://customer.com/landing?utm_source=facebook&fbclid=IwAR123"},
    ).json()
    submit = client.post(
        f"/api/v1/public/sessions/{session['session_id']}/submit",
        json={
            "answers": {"q_budget": "Rs 30,000+", "q_timeline": "Within 30 days", "q_need": "Yes"},
            "email": "riya@brandlane.in",
            "name": "Riya Sharma",
            "fbp": "fb.1.111.222",
            "fbc": "fb.1.333.444.IwAR123",
        },
    )
    assert submit.json()["outcome"] == "qualified"
    booking = client.post(
        "/api/v1/public/bookings",
        json={"session_id": session["session_id"], "start_time": "2026-11-18T12:30:00", "email": "riya@brandlane.in"},
    )
    assert booking.status_code == 201
    return booking.json()["booking_id"]


def test_pixel_payload_fires_for_confirmed_qualified_booking(client, db, published_form):
    booking_id = _qualified_booking(client, db, published_form)
    resp = client.get(f"/api/v1/public/bookings/{booking_id}/pixel-payload")
    assert resp.status_code == 200
    body = resp.json()
    assert body["should_fire"] is True
    assert body["event_name"] == "QualifiedBooking"
    assert body["event_id"] == _expected_event_id(booking_id)


def test_pixel_payload_false_after_pixel_fired(client, db, published_form):
    booking_id = _qualified_booking(client, db, published_form)

    fired = client.post(f"/api/v1/public/bookings/{booking_id}/pixel-fired")
    assert fired.json() == {"ok": True, "already_fired": False}

    again = client.post(f"/api/v1/public/bookings/{booking_id}/pixel-fired")
    assert again.json() == {"ok": True, "already_fired": True}

    resp = client.get(f"/api/v1/public/bookings/{booking_id}/pixel-payload")
    assert resp.json()["should_fire"] is False


def test_pixel_payload_false_for_pending_booking(client, db, published_form):
    booking_id = _qualified_booking(client, db, published_form)
    db.query(Booking).filter(Booking.id == booking_id).update({"status": "pending"})
    db.commit()
    resp = client.get(f"/api/v1/public/bookings/{booking_id}/pixel-payload")
    assert resp.json()["should_fire"] is False


def test_pixel_payload_false_for_cancelled_booking(client, db, published_form):
    booking_id = _qualified_booking(client, db, published_form)
    db.query(Booking).filter(Booking.id == booking_id).update({"status": "cancelled"})
    db.commit()
    resp = client.get(f"/api/v1/public/bookings/{booking_id}/pixel-payload")
    assert resp.json()["should_fire"] is False


def test_pixel_payload_false_for_unqualified_booking(client, db, published_form):
    booking_id = _qualified_booking(client, db, published_form)
    db.query(Booking).filter(Booking.id == booking_id).update({"qualified": False})
    db.commit()
    resp = client.get(f"/api/v1/public/bookings/{booking_id}/pixel-payload")
    assert resp.json()["should_fire"] is False


def test_disqualified_lead_cannot_book_at_all(client, db, published_form):
    session = client.post(
        "/api/v1/public/sessions",
        json={"form": published_form.slug},
    ).json()
    submit = client.post(
        f"/api/v1/public/sessions/{session['session_id']}/submit",
        json={"answers": {"q_budget": "Under Rs 10,000", "q_timeline": "Just exploring", "q_need": "No"}},
    )
    assert submit.json()["outcome"] == "disqualified"
    assert submit.json()["next_step"] == "show_not_a_fit"

    booking = client.post(
        "/api/v1/public/bookings",
        json={"session_id": session["session_id"], "start_time": "2026-11-18T12:30:00", "email": "karan@example.com"},
    )
    assert booking.status_code == 403


def test_booking_rejected_without_prior_submit(client, db, published_form, org_and_token):
    # craft a qualified session without submitting → no lead, cannot book
    from app.models import FormSession

    org, _token = org_and_token
    session = client.post("/api/v1/public/sessions", json={"form": published_form.slug}).json()
    db.query(FormSession).filter(FormSession.id == session["session_id"]).update({"outcome": "qualified"})
    db.commit()
    resp = client.post(
        "/api/v1/public/bookings",
        json={"session_id": session["session_id"], "start_time": "2026-11-18T12:30:00", "email": "nobody@example.com"},
    )
    assert resp.status_code in (403, 409)


def test_booking_response_includes_deterministic_event_id(client, db, published_form):
    session = client.post("/api/v1/public/sessions", json={"form": published_form.slug}).json()
    client.post(
        f"/api/v1/public/sessions/{session['session_id']}/submit",
        json={"answers": {"q_budget": "Rs 30,000+", "q_timeline": "Within 30 days", "q_need": "Yes"}, "email": "riya@brandlane.in"},
    )
    booking = client.post(
        "/api/v1/public/bookings",
        json={"session_id": session["session_id"], "start_time": "2026-11-18T12:30:00", "email": "riya@brandlane.in"},
    )
    body = booking.json()
    assert body["event_id"] == _expected_event_id(body["booking_id"])
    assert body["status"] == "confirmed"
    assert body["qualified"] is True


def test_host_tracking_fields_captured_in_lead_source(client, db, published_form, org_and_token):
    org, _token = org_and_token
    session = client.post(
        "/api/v1/public/sessions",
        json={
            "form": published_form.slug,
            "host_page_url": "https://customer.com/landing?utm_source=facebook&utm_campaign=retargeting_nov&fbclid=IwAR777",
            "embed_mode": "inline",
        },
    ).json()
    client.post(
        f"/api/v1/public/sessions/{session['session_id']}/submit",
        json={
            "answers": {"q_budget": "Rs 30,000+", "q_timeline": "Within 30 days", "q_need": "Yes"},
            "email": "riya@brandlane.in",
            "fbp": "fb.1.111.222",
            "fbc": "fb.1.333.444.IwAR777",
        },
    )

    from app.models import LeadSource

    source = db.query(LeadSource).filter(LeadSource.form_session_id == session["session_id"]).one()
    assert source.host_page_url == "https://customer.com/landing?utm_source=facebook&utm_campaign=retargeting_nov&fbclid=IwAR777"
    assert source.host_origin == "https://customer.com"
    assert source.embed_mode == "inline"
    assert source.fbp == "fb.1.111.222"
    assert source.fbc == "fb.1.333.444.IwAR777"
    assert source.utm_source == "facebook"
    assert source.utm_campaign == "retargeting_nov"
    assert source.fbclid == "IwAR777"
