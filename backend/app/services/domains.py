import ipaddress
import re
from urllib.parse import urlsplit

_LABEL_RE = re.compile(r"^(?!-)[a-z0-9-]{1,63}(?<!-)$")


class DomainError(ValueError):
    pass


def normalize_domain(raw: str) -> str:
    """Normalize user input to a bare lowercase host (no scheme, path, or trailing dot).

    Accepts: "acme.com", "https://acme.com/landing?utm_source=x", "HTTPS://ACME.COM.",
    "*.acme.com" (wildcard is stripped — subdomain matching is built into the rule below).
    Rejects IPs, malformed labels, and empty input.
    """
    s = (raw or "").strip().lower()
    if not s:
        raise DomainError("Domain is required")

    if "://" not in s and not s.startswith("//"):
        s = "https://" + s
    parsed = urlsplit(s)
    host = parsed.hostname
    if not host:
        raise DomainError("Could not parse a host from the input")

    host = host.strip().lower().rstrip(".")
    if host.startswith("*."):
        host = host[2:]
    if host.startswith("www."):
        host = host[4:]

    if len(host) > 253:
        raise DomainError("Domain is too long")

    try:
        ipaddress.ip_address(host)
    except ValueError:
        pass
    else:
        raise DomainError("IP addresses are not allowed as domains")

    labels = host.split(".")
    if len(labels) < 2:
        raise DomainError("Enter a full domain, e.g. acme.com")
    for label in labels:
        if not label or not _LABEL_RE.match(label):
            raise DomainError(f"Invalid domain label: {label!r}")

    return host


def domain_matches(allowed_domain: str, host: str) -> bool:
    """A stored domain matches the host itself and any of its subdomains."""
    allowed = allowed_domain.strip().lower().rstrip(".")
    candidate = host.strip().lower().rstrip(".")
    return candidate == allowed or candidate.endswith("." + allowed)


def host_of_url(url: str) -> str | None:
    try:
        host = urlsplit(url).hostname
    except ValueError:
        return None
    return host.lower().rstrip(".") if host else None


def origin_of_url(url: str) -> str | None:
    try:
        parsed = urlsplit(url)
    except ValueError:
        return None
    if not parsed.scheme or not parsed.netloc:
        return None
    return f"{parsed.scheme}://{parsed.netloc}".lower()
