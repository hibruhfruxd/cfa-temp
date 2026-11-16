from app.models import AllowedDomain


def test_frame_ancestors_none_when_no_domains(client, published_form):
    resp = client.get(f"/embed/f/{published_form.slug}")
    assert resp.status_code == 200
    csp = resp.headers.get("content-security-policy", "")
    assert "frame-ancestors 'none'" in csp
    assert "x-frame-options" not in {k.lower() for k in resp.headers.keys()}


def test_frame_ancestors_lists_allowed_domain_and_subdomains(client, db, published_form, org_and_token):
    org, _token = org_and_token
    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    db.commit()

    resp = client.get(f"/embed/f/{published_form.slug}")
    assert resp.status_code == 200
    csp = resp.headers.get("content-security-policy", "")
    assert "frame-ancestors" in csp
    assert "https://customer.com" in csp
    assert "https://*.customer.com" in csp
    assert "'self'" in csp
    assert "x-frame-options" not in {k.lower() for k in resp.headers.keys()}


def test_embed_frame_404_for_unknown_slug(client):
    resp = client.get("/embed/f/does-not-exist")
    assert resp.status_code == 404
