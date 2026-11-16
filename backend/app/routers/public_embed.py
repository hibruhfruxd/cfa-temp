import logging
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..cache import TTLCache
from ..config import get_settings
from ..database import get_db
from ..deps import allowed_hosts, cors_headers, enforce_public_origin, is_allowed_origin
from ..models import AllowedDomain, EmbedInstallation, EmbedSettings, Form
from ..ratelimit import client_ip, limiter
from ..schemas.public import EmbedPingRequest
from ..services.domains import host_of_url
from ..services.embed import get_or_create_meta_integration, public_event_mapping

router = APIRouter(prefix="/api/v1/public/embed", tags=["public-embed"])

settings = get_settings()
logger = logging.getLogger("calforads.embed")
_config_cache = TTLCache(maxsize=512, ttl_seconds=settings.embed_config_ttl_seconds)


def _load_form(db: Session, slug: str) -> Form:
    form_row = db.query(Form).filter(Form.slug == slug).first()
    if form_row is None or form_row.status != "published":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found")
    return form_row


@router.get("/config")
def get_config(
    request: Request,
    form: str = Query(..., max_length=120),
    db: Session = Depends(get_db),
):
    form_slug = form.strip().lower()
    origin = request.headers.get("origin")

    form_row = _load_form(db, form_slug)
    allowed = allowed_hosts(db, form_row.organization_id)
    enforce_public_origin(origin, allowed)

    payload = _config_cache.get(form_slug)
    if payload is None:
        embed = (
            db.query(EmbedSettings)
            .filter(
                EmbedSettings.organization_id == form_row.organization_id,
                EmbedSettings.form_id == form_row.id,
            )
            .first()
        )
        meta = get_or_create_meta_integration(db, form_row.organization_id)
        payload = {
            "form_slug": form_slug,
            "mode": embed.mode if embed else "inline",
            "mode_options": ["inline", "popup", "floating"],
            "theme": embed.theme if embed else "auto",
            "hide_header": embed.hide_header if embed else False,
            "button_text": embed.button_text if embed else "Book a call",
            "button_position": embed.button_position if embed else "bottom-right",
            "pixel": {
                "pixel_id": meta.pixel_id,
                "pixel_mode": meta.pixel_mode,
                "event_mapping": public_event_mapping(meta),
            },
            "api_origin": settings.calforads_origin,
        }
        _config_cache.set(form_slug, payload)

    limiter.check(f"embed-config|{client_ip(request)}", limit=120, window_seconds=60)

    return JSONResponse(
        content=payload,
        headers={"Cache-Control": "public, max-age=60", **cors_headers(origin, allowed)},
    )


@router.post("/ping")
def ping(
    payload: EmbedPingRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    origin = request.headers.get("origin")
    ip = client_ip(request)
    limiter.check(f"embed-ping|{ip}|{host_of_url(origin) if origin else 'no-origin'}", limit=60, window_seconds=60)

    form_row = _load_form(db, payload.form.strip().lower())
    allowed = allowed_hosts(db, form_row.organization_id)

    if not origin:
        # Pings must come from an embedded page, not from curl.
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Origin header required")
    if not is_allowed_origin(origin, allowed):
        logger.warning("Rejected embed ping from %s for org %s", origin, form_row.organization_id)
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="This origin is not allowed")

    page_host = host_of_url(payload.page_url)
    if not page_host:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid page_url")

    now = datetime.utcnow()
    meta = get_or_create_meta_integration(db, form_row.organization_id)
    pixel_id_matches = bool(payload.pixel_id_detected and meta.pixel_id and payload.pixel_id_detected == meta.pixel_id)

    installation = (
        db.query(EmbedInstallation)
        .filter(
            EmbedInstallation.organization_id == form_row.organization_id,
            EmbedInstallation.page_url == payload.page_url,
        )
        .first()
    )
    if installation is None:
        installation = EmbedInstallation(
            organization_id=form_row.organization_id,
            domain=page_host,
            page_url=payload.page_url,
            script_version=payload.script_version,
            pixel_found=payload.pixel_found,
            pixel_id_detected=payload.pixel_id_detected,
            pixel_id_matches=pixel_id_matches,
            fbp_readable=payload.fbp_readable,
            first_seen_at=now,
            last_seen_at=now,
        )
        db.add(installation)
    else:
        installation.domain = page_host
        installation.script_version = payload.script_version
        installation.pixel_found = payload.pixel_found
        installation.pixel_id_detected = payload.pixel_id_detected
        installation.pixel_id_matches = pixel_id_matches
        installation.fbp_readable = payload.fbp_readable
        installation.last_seen_at = now

    domain_row = (
        db.query(AllowedDomain)
        .filter(
            AllowedDomain.organization_id == form_row.organization_id,
            AllowedDomain.domain == page_host,
        )
        .first()
    )
    if domain_row is None:
        db.add(
            AllowedDomain(
                organization_id=form_row.organization_id,
                domain=page_host,
                status="detected",
                last_seen_at=now,
            )
        )
    else:
        domain_row.status = "detected"
        domain_row.last_seen_at = now

    db.commit()

    return JSONResponse(
        content={"ok": True, "domain_allowed": True},
        headers=cors_headers(origin, allowed),
    )
