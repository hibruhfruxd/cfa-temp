import ipaddress
import socket
from urllib.parse import urljoin, urlsplit

import httpx

MAX_BYTES = 1_000_000  # 1 MB cap for the embed-verification fetch
TIMEOUT_SECONDS = 5.0
MAX_REDIRECTS = 5


class SSRFError(ValueError):
    pass


def _resolve_host(host: str) -> list[ipaddress.IPv4Address | ipaddress.IPv6Address]:
    try:
        infos = socket.getaddrinfo(host, None)
    except socket.gaierror as exc:
        raise SSRFError("Host could not be resolved") from exc
    addresses = []
    for info in infos:
        try:
            addresses.append(ipaddress.ip_address(info[4][0]))
        except ValueError:
            continue
    if not addresses:
        raise SSRFError("Host could not be resolved")
    return addresses


def validate_fetch_url(url: str) -> str:
    """Validate a URL for safe server-side fetching.

    Only http/https, public DNS-resolvable IPs. Blocks loopback, private,
    link-local, CGNAT, reserved, multicast and unspecified addresses.
    """
    try:
        parsed = urlsplit(url)
    except ValueError as exc:
        raise SSRFError("Invalid URL") from exc

    if parsed.scheme not in ("http", "https"):
        raise SSRFError("Only http:// and https:// URLs are allowed")
    host = parsed.hostname
    if not host:
        raise SSRFError("URL has no host")
    if parsed.username or parsed.password:
        raise SSRFError("Credentials in the URL are not allowed")
    if parsed.port is not None and not (1 <= parsed.port <= 65535):
        raise SSRFError("Invalid port")

    for ip in _resolve_host(host):
        if not ip.is_global:
            raise SSRFError(f"Host resolves to a non-public address ({ip})")
    return url


async def fetch_public_url(url: str, max_bytes: int = MAX_BYTES, timeout: float = TIMEOUT_SECONDS) -> tuple[int, dict, bytes]:
    """Fetch a URL with SSRF protections: validates every redirect hop, caps size."""
    current = validate_fetch_url(url)

    for _ in range(MAX_REDIRECTS + 1):
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=False) as client:
            try:
                async with client.stream("GET", current, headers={"User-Agent": "CalforadsEmbedVerifier/1.0"}) as resp:
                    if resp.status_code in (301, 302, 303, 307, 308):
                        location = resp.headers.get("location")
                        if not location:
                            raise SSRFError("Redirect without a Location header")
                        current = validate_fetch_url(urljoin(current, location))
                        continue
                    chunks: list[bytes] = []
                    size = 0
                    async for chunk in resp.aiter_bytes(65536):
                        size += len(chunk)
                        if size > max_bytes:
                            raise SSRFError("Response is too large")
                        chunks.append(chunk)
                    return resp.status_code, dict(resp.headers), b"".join(chunks)
            except httpx.TimeoutException as exc:
                raise SSRFError("The URL timed out") from exc
            except httpx.HTTPError as exc:
                raise SSRFError(f"Could not fetch the URL: {exc}") from exc

    raise SSRFError("Too many redirects")
