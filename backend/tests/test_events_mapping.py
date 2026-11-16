import copy

from app.models import DEFAULT_EVENT_MAPPING, TrackingIntegration


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_meta_events_defaults(client, db, org_and_token):
    _org, token = org_and_token
    resp = client.get("/api/v1/integrations/meta/events", headers=_auth(token))
    assert resp.status_code == 200
    body = resp.json()
    assert body["pixel_mode"] == "host_page"
    assert body["map_to_standard_event"] is False
    assert body["event_mapping"]["QualifiedBooking"]["enabled"] is True
    assert body["event_mapping"]["CalforadsDisqualified"]["enabled"] is False
    assert set(body["event_mapping"]) == set(DEFAULT_EVENT_MAPPING)


def test_meta_events_update_disables_qualified_booking(client, db, org_and_token):
    org, token = org_and_token
    resp = client.put(
        "/api/v1/integrations/meta/events",
        json={"pixel_mode": "both", "event_mapping": {**copy.deepcopy(DEFAULT_EVENT_MAPPING), "QualifiedBooking": {"meta_event": "QualifiedBooking", "enabled": False}}},
        headers=_auth(token),
    )
    assert resp.status_code == 200
    assert resp.json()["pixel_mode"] == "both"
    assert resp.json()["event_mapping"]["QualifiedBooking"]["enabled"] is False

    # The disabled event is never exposed to the browser.
    from app.services.embed import effective_browser_event, get_or_create_meta_integration

    meta = get_or_create_meta_integration(db, org.id)
    assert effective_browser_event(meta, "QualifiedBooking") is None


def test_meta_events_update_validates_pixel_mode(client, org_and_token):
    _org, token = org_and_token
    resp = client.put(
        "/api/v1/integrations/meta/events",
        json={"pixel_mode": "everywhere"},
        headers=_auth(token),
    )
    assert resp.status_code == 422


def test_meta_events_update_rejects_unknown_mapping_key(client, org_and_token):
    _org, token = org_and_token
    resp = client.put(
        "/api/v1/integrations/meta/events",
        json={"event_mapping": {"TotallyMadeUpEvent": {"meta_event": "x", "enabled": True}}},
        headers=_auth(token),
    )
    assert resp.status_code == 400


def test_map_to_standard_event_renames_qualified_booking(client, db, org_and_token):
    org, token = org_and_token
    resp = client.put(
        "/api/v1/integrations/meta/events",
        json={"map_to_standard_event": True, "standard_event_name": "Schedule"},
        headers=_auth(token),
    )
    assert resp.status_code == 200
    assert resp.json()["map_to_standard_event"] is True

    from app.services.embed import effective_browser_event, get_or_create_meta_integration

    meta = get_or_create_meta_integration(db, org.id)
    assert effective_browser_event(meta, "QualifiedBooking") == "Schedule"


def test_qualify_booking_never_sent_for_disqualified_event(client, db, org_and_token):
    # CalforadsDisqualified disabled by default — never exposed
    from app.services.embed import effective_browser_event, get_or_create_meta_integration

    org, _token = org_and_token
    meta = get_or_create_meta_integration(db, org.id)
    assert effective_browser_event(meta, "CalforadsDisqualified") is None
    assert effective_browser_event(meta, "QualifiedBooking") == "QualifiedBooking"
