import pytest
from fastapi import status

from app.services.domains import DomainError, domain_matches, normalize_domain


def test_normalize_strips_scheme_path_and_query():
    assert normalize_domain("https://acme.com/landing?utm_source=x&fbclid=1") == "acme.com"
    assert normalize_domain("http://shop.acme.com/") == "shop.acme.com"
    assert normalize_domain("//acme.co.uk/page") == "acme.co.uk"


def test_normalize_lowercases_and_strips_dot():
    assert normalize_domain("HTTPS://ACME.COM.") == "acme.com"
    assert normalize_domain("Acme.COM") == "acme.com"


def test_normalize_strips_wildcard_and_www():
    assert normalize_domain("*.acme.com") == "acme.com"
    assert normalize_domain("www.acme.com") == "acme.com"


def test_normalize_rejects_ips():
    with pytest.raises(DomainError):
        normalize_domain("127.0.0.1")
    with pytest.raises(DomainError):
        normalize_domain("192.168.1.1")
    with pytest.raises(DomainError):
        normalize_domain("[::1]")


def test_normalize_rejects_empty_and_garbage():
    with pytest.raises(DomainError):
        normalize_domain("")
    with pytest.raises(DomainError):
        normalize_domain("   ")
    with pytest.raises(DomainError):
        normalize_domain("not a domain!")
    with pytest.raises(DomainError):
        normalize_domain("acme")


def test_domain_matches_allows_subdomains():
    assert domain_matches("acme.com", "acme.com")
    assert domain_matches("acme.com", "app.acme.com")
    assert domain_matches("acme.com", "deep.app.acme.com")
    assert not domain_matches("acme.com", "acme.com.evil.com")
    assert not domain_matches("acme.com", "acmecorp.com")


def test_create_list_delete_domain_endpoints(client, org_and_token):
    _org, token = org_and_token
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post("/api/v1/install/domains", json={"domain": "https://Acme.com/some/path?utm_source=x"}, headers=headers)
    assert created.status_code == status.HTTP_201_CREATED
    assert created.json()["domain"] == "acme.com"
    assert created.json()["status"] == "pending"

    duplicate = client.post("/api/v1/install/domains", json={"domain": "acme.com"}, headers=headers)
    assert duplicate.status_code == status.HTTP_409_CONFLICT

    listing = client.get("/api/v1/install/domains", headers=headers)
    assert listing.status_code == status.HTTP_200_OK
    assert any(d["domain"] == "acme.com" for d in listing.json())

    domain_id = created.json()["id"]
    deleted = client.delete(f"/api/v1/install/domains/{domain_id}", headers=headers)
    assert deleted.status_code == status.HTTP_204_NO_CONTENT

    listing_after = client.get("/api/v1/install/domains", headers=headers)
    assert not any(d["domain"] == "acme.com" for d in listing_after.json())


def test_create_domain_rejects_garbage(client, org_and_token):
    _org, token = org_and_token
    resp = client.post("/api/v1/install/domains", json={"domain": "not a domain!"}, headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == status.HTTP_400_BAD_REQUEST


def test_domains_require_auth(client):
    assert client.get("/api/v1/install/domains").status_code == status.HTTP_401_UNAUTHORIZED


def test_domains_require_write_role(client, db):
    from app.models import Organization, OrganizationMember, User
    from app.security import hash_password

    org = Organization(name="Viewer Org")
    db.add(org)
    db.flush()
    user = User(email="viewer@example.com", name="View Only", password_hash=hash_password("Sup3rSecret!"))
    db.add(user)
    db.flush()
    db.add(OrganizationMember(organization_id=org.id, user_id=user.id, role="viewer"))
    db.commit()

    login = client.post("/api/v1/auth/login", json={"email": "viewer@example.com", "password": "Sup3rSecret!"})
    token = login.json()["access_token"]
    resp = client.post("/api/v1/install/domains", json={"domain": "viewer-co.com"}, headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == status.HTTP_403_FORBIDDEN
