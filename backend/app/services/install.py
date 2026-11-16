import re
from dataclasses import dataclass, field

from sqlalchemy.orm import Session

from ..models import Form
from .domains import host_of_url
from .ssrf import fetch_public_url

_EMBED_SCRIPT_RE = re.compile(
    r"<script\b(?P<attrs>[^>]*\bsrc=[\"'][^\"']*embed[^\"']*\.js[^\"']*[\"'][^>]*)>",
    re.IGNORECASE,
)
_DATA_FORM_RE = re.compile(r"data-form=[\"'](?P<slug>[a-z0-9][a-z0-9-]{0,118}[a-z0-9])[\"']", re.IGNORECASE)


@dataclass
class InstallCheck:
    script_found: bool
    detected_form_slug: str | None
    domain_allowed: bool
    form_exists_and_published: bool
    page_title: str | None = None
    network: dict = field(default_factory=dict)


def detect_embed(html: str) -> tuple[bool, str | None]:
    for match in _EMBED_SCRIPT_RE.finditer(html):
        attrs = match.group("attrs") or ""
        form_match = _DATA_FORM_RE.search(attrs)
        if form_match:
            return True, form_match.group("slug").lower()
    if _DATA_FORM_RE.search(html):
        match = _DATA_FORM_RE.search(html)
        return (True, match.group("slug").lower()) if match else (True, None)
    return False, None


async def verify_url(url: str, organization_id: str, db: Session, allowed_hosts: list[str]) -> InstallCheck:
    """Fetch url (SSRF-safe) and return the install checklist.

    Pixel/cookie verification is deliberately NOT done here — it comes from the live ping.
    """
    from .domains import domain_matches

    host = host_of_url(url)
    domain_allowed = bool(host) and any(domain_matches(allowed, host) for allowed in allowed_hosts)

    status_code, headers, body = await fetch_public_url(url)
    html = body.decode("utf-8", errors="ignore")

    script_found, slug = detect_embed(html)
    form_exists_and_published = False
    if slug:
        form = (
            db.query(Form)
            .filter(Form.slug == slug, Form.organization_id == organization_id)
            .first()
        )
        form_exists_and_published = bool(form and form.status == "published")

    title_match = re.search(r"<title[^>]*>(?P<title>[^<]{0,200})</title>", html, re.IGNORECASE)
    page_title = title_match.group("title").strip() if title_match else None

    return InstallCheck(
        script_found=script_found,
        detected_form_slug=slug,
        domain_allowed=domain_allowed,
        form_exists_and_published=form_exists_and_published,
        page_title=page_title,
        network={"status_code": status_code, "bytes_read": len(body), "final_url_host": host},
    )
