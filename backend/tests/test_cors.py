def _origin_headers(origin):
    return {"Origin": origin}


def test_config_allows_calforads_origin_without_allowed_domains(client, published_form):
    resp = client.get(
        f"/api/v1/public/embed/config?form={published_form.slug}",
        headers=_origin_headers("https://calforads.com"),
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == "https://calforads.com"
    assert resp.headers.get("access-control-allow-credentials") == "false"
    assert resp.headers.get("access-control-allow-origin") != "*"


def test_config_rejects_unknown_origin(client, published_form, org_and_token):
    # org has no allowed domains yet — a customer origin must not get CORS clearance
    resp = client.get(
        f"/api/v1/public/embed/config?form={published_form.slug}",
        headers=_origin_headers("https://evil.example.net"),
    )
    assert resp.status_code == 403
    assert "access-control-allow-origin" not in resp.headers


def test_config_allows_registered_origin(client, db, published_form, org_and_token):
    org, _token = org_and_token
    from app.models import AllowedDomain

    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    db.commit()

    resp = client.get(
        f"/api/v1/public/embed/config?form={published_form.slug}",
        headers=_origin_headers("https://app.customer.com"),
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == "https://app.customer.com"


def test_preflight_allowed_for_registered_origin(client, db, published_form, org_and_token):
    org, _token = org_and_token
    from app.models import AllowedDomain

    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    db.commit()

    resp = client.options(
        "/api/v1/public/embed/ping",
        headers={
            "Origin": "https://customer.com",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert resp.status_code == 204
    assert resp.headers.get("access-control-allow-origin") == "https://customer.com"
    assert resp.headers.get("access-control-allow-credentials") == "false"


def test_preflight_rejected_for_unknown_origin(client, published_form):
    resp = client.options(
        "/api/v1/public/embed/ping",
        headers={
            "Origin": "https://evil.example.net",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert resp.status_code == 403
    assert "access-control-allow-origin" not in resp.headers
