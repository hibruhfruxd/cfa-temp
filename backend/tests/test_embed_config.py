def test_embed_config_returns_public_shape_and_caches(client, published_form):
    resp = client.get(f"/api/v1/public/embed/config?form={published_form.slug}")
    assert resp.status_code == 200
    assert "max-age=60" in resp.headers.get("cache-control", "")

    body = resp.json()
    assert body["form_slug"] == published_form.slug
    assert body["hide_header"] is False
    assert body["mode"] in ("inline", "popup", "floating")
    assert body["mode_options"] == ["inline", "popup", "floating"]
    assert body["theme"] in ("light", "dark", "auto")

    pixel = body["pixel"]
    assert set(pixel) == {"pixel_id", "pixel_mode", "event_mapping"}
    assert pixel["pixel_mode"] == "host_page"

    mapping = pixel["event_mapping"]
    assert set(mapping) == {
        "CalforadsFormStarted",
        "CalforadsFormSubmitted",
        "CalforadsQualified",
        "CalforadsDisqualified",
        "CalforadsBookingInitiated",
        "QualifiedBooking",
    }
    # names + enabled only — values must be booleans, nothing else
    assert all(isinstance(v, bool) for v in mapping.values())

    # Never any secrets or business rules
    raw = resp.text
    assert "capi_token" not in raw
    assert "rules" not in raw
    assert "booking_token" not in raw
    assert "access_token" not in raw
    assert "password" not in raw


def test_embed_config_404_for_unpublished_form(client, db, org_and_token):
    org, _token = org_and_token
    from app.models import Form

    form = Form(organization_id=org.id, name="Draft funnel", slug="draft-funnel-test", status="draft")
    db.add(form)
    db.commit()

    resp = client.get("/api/v1/public/embed/config?form=draft-funnel-test")
    assert resp.status_code == 404


def test_embed_config_404_for_unknown_form(client):
    resp = client.get("/api/v1/public/embed/config?form=nope-not-real")
    assert resp.status_code == 404


def test_embed_ping_and_config_roundtrip(client, db, published_form, org_and_token):
    org, _token = org_and_token
    from app.models import AllowedDomain

    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    db.commit()

    cfg = client.get(f"/api/v1/public/embed/config?form={published_form.slug}", headers={"Origin": "https://customer.com"})
    assert cfg.status_code == 200
    assert cfg.json()["api_origin"]

    ping = client.post(
        "/api/v1/public/embed/ping",
        json={"form": published_form.slug, "page_url": "https://customer.com/", "script_version": "1", "pixel_found": False, "fbp_readable": False},
        headers={"Origin": "https://customer.com"},
    )
    assert ping.status_code == 200
    assert ping.json() == {"ok": True, "domain_allowed": True}
