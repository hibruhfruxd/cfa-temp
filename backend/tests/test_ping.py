from datetime import datetime

from app.models import AllowedDomain, EmbedInstallation, TrackingIntegration


def _ping(client, slug, origin):
    return client.post(
        "/api/v1/public/embed/ping",
        json={
            "form": slug,
            "page_url": "https://customer.com/landing?utm_source=facebook",
            "script_version": "1.4.2",
            "pixel_found": True,
            "pixel_id_detected": "1234567890123456",
            "fbp_readable": True,
        },
        headers={"Origin": origin},
    )


def test_ping_upserts_installation_and_marks_domain_detected(client, db, published_form, org_and_token):
    org, _token = org_and_token
    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    meta = TrackingIntegration(organization_id=org.id, provider="meta", pixel_id="1234567890123456")
    db.add(meta)
    db.commit()

    resp = _ping(client, published_form.slug, "https://customer.com")
    assert resp.status_code == 200
    assert resp.json() == {"ok": True, "domain_allowed": True}

    rows = db.query(EmbedInstallation).filter(EmbedInstallation.page_url == "https://customer.com/landing?utm_source=facebook").all()
    assert len(rows) == 1
    row = rows[0]
    assert row.pixel_found is True
    assert row.pixel_id_detected == "1234567890123456"
    assert row.pixel_id_matches is True
    assert row.fbp_readable is True
    assert row.script_version == "1.4.2"

    domain_row = db.query(AllowedDomain).filter(AllowedDomain.domain == "customer.com").one()
    assert domain_row.status == "detected"
    assert domain_row.last_seen_at is not None

    # Second ping updates the same row instead of creating a duplicate.
    first_seen = row.first_seen_at
    resp2 = _ping(client, published_form.slug, "https://customer.com")
    assert resp2.status_code == 200
    db.expire_all()
    rows = db.query(EmbedInstallation).filter(EmbedInstallation.page_url == "https://customer.com/landing?utm_source=facebook").all()
    assert len(rows) == 1
    assert rows[0].first_seen_at == first_seen


def test_ping_reports_pixel_mismatch(client, db, published_form, org_and_token):
    org, _token = org_and_token
    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    db.add(TrackingIntegration(organization_id=org.id, provider="meta", pixel_id="9999999999999999"))
    db.commit()

    resp = _ping(client, published_form.slug, "https://customer.com")
    assert resp.status_code == 200
    row = db.query(EmbedInstallation).filter(EmbedInstallation.domain == "customer.com").one()
    assert row.pixel_id_matches is False


def test_ping_rejects_unregistered_origin(client, db, published_form):
    resp = _ping(client, published_form.slug, "https://evil.example.net")
    assert resp.status_code == 403
    assert db.query(EmbedInstallation).count() == 0


def test_ping_requires_origin(client, published_form):
    resp = client.post(
        "/api/v1/public/embed/ping",
        json={"form": published_form.slug, "page_url": "https://customer.com/", "pixel_found": False, "fbp_readable": False},
    )
    assert resp.status_code == 403


def test_ping_allows_calforads_origin(client, db, published_form):
    resp = _ping(client, published_form.slug, "https://calforads.com")
    assert resp.status_code == 200
