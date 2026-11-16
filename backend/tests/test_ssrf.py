import pytest

from app.services import ssrf
from app.services.ssrf import SSRFError, validate_fetch_url


def test_blocks_loopback_and_private_literals():
    for url in (
        "http://127.0.0.1/",
        "http://127.0.0.2:8080/admin",
        "http://10.0.0.5/",
        "http://172.16.0.1/",
        "http://192.168.1.100/",
        "http://169.254.169.254/latest/meta-data",
        "http://0.0.0.0/",
        "http://[::1]/",
        "http://[fe80::1]/",
    ):
        with pytest.raises(SSRFError):
            validate_fetch_url(url)


def test_blocks_non_http_schemes():
    with pytest.raises(SSRFError):
        validate_fetch_url("ftp://example.com/file")
    with pytest.raises(SSRFError):
        validate_fetch_url("file:///etc/passwd")
    with pytest.raises(SSRFError):
        validate_fetch_url("gopher://example.com/")


def test_blocks_credentials_in_url():
    with pytest.raises(SSRFError):
        validate_fetch_url("http://user:pass@example.com/")


def test_blocks_host_resolving_to_private_ip(monkeypatch):
    class FakeAddr:
        pass

    def fake_getaddrinfo(host, port, *args, **kwargs):
        return [(2, 1, 6, "", ("192.168.10.4", 0))]

    monkeypatch.setattr(ssrf.socket, "getaddrinfo", fake_getaddrinfo)
    with pytest.raises(SSRFError):
        validate_fetch_url("https://internal-service.example.com/")


def test_allows_public_host(monkeypatch):
    def fake_getaddrinfo(host, port, *args, **kwargs):
        return [(2, 1, 6, "", ("93.184.216.34", 0))]

    monkeypatch.setattr(ssrf.socket, "getaddrinfo", fake_getaddrinfo)
    assert validate_fetch_url("https://example.com/landing").startswith("https://example.com")


def test_dns_failure_is_rejected(monkeypatch):
    import socket

    def fake_getaddrinfo(host, port, *args, **kwargs):
        raise socket.gaierror("nope")

    monkeypatch.setattr(ssrf.socket, "getaddrinfo", fake_getaddrinfo)
    with pytest.raises(SSRFError):
        validate_fetch_url("https://does-not-exist.example/")


def test_install_test_endpoint_reports_script_and_domain_and_form(client, org_and_token, db, monkeypatch):
    from app.models import AllowedDomain, Form
    from app.services import install as install_service

    org, token = org_and_token
    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    db.add(Form(organization_id=org.id, name="Agency discovery", slug="agency-discovery", status="published"))
    db.commit()

    html = """
    <html><head><title>Acme — Qualification</title></head>
    <body>
      <div data-form="agency-discovery"></div>
      <script src="https://calforads.com/embed/embed.js" data-form="agency-discovery" async></script>
    </body></html>
    """

    async def fake_fetch(url, *args, **kwargs):
        return 200, {"content-type": "text/html"}, html.encode()

    monkeypatch.setattr(install_service, "fetch_public_url", fake_fetch)

    resp = client.post(
        "/api/v1/install/test",
        json={"url": "https://customer.com/landing"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["script_found"] is True
    assert body["domain_allowed"] is True
    assert body["form_exists_and_published"] is True
    assert body["detected_form_slug"] == "agency-discovery"
    assert body["page_title"] == "Acme — Qualification"


def test_install_test_endpoint_reports_missing_script(client, org_and_token, db, monkeypatch):
    from app.models import AllowedDomain
    from app.services import install as install_service

    org, token = org_and_token
    db.add(AllowedDomain(organization_id=org.id, domain="customer.com", status="pending"))
    db.commit()

    async def fake_fetch(url, *args, **kwargs):
        return 200, {}, b"<html><body>No embed here</body></html>"

    monkeypatch.setattr(install_service, "fetch_public_url", fake_fetch)

    resp = client.post(
        "/api/v1/install/test",
        json={"url": "https://customer.com/other-page"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    assert resp.json()["script_found"] is False
    assert resp.json()["form_exists_and_published"] is False


def test_install_test_endpoint_rejects_private_targets(client, org_and_token):
    _org, token = org_and_token

    # The real SSRF validator runs before any network I/O — no fetch is possible here.
    resp = client.post(
        "/api/v1/install/test",
        json={"url": "http://169.254.169.254/latest/meta-data"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 400
