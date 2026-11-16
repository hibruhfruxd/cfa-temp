import logging
from datetime import datetime
from urllib.parse import parse_qsl, urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..deps import allowed_hosts, cors_headers, enforce_public_origin
from ..models import (
    Booking,
    ConversionEvent,
    Form,
    FormSession,
    Lead,
    LeadSource,
    TrackingIntegration,
)
from ..ratelimit import client_ip, limiter
from ..schemas.public import (
    BookingCreateRequest,
    SessionCreateRequest,
    SessionSubmitRequest,
    TrackingFields,
)
from ..security import new_booking_token
from ..services.embed import deterministic_event_id, effective_browser_event, get_or_create_meta_integration
from ..services.rules import evaluate, next_step_for

router = APIRouter(prefix="/api/v1/public", tags=["public-funnel"])

logger = logging.getLogger("calforads.funnel")

TRACKING_KEYS = (
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "fbclid",
    "gclid",
)


def _load_form(db: Session, slug: str) -> Form:
    form_row = db.query(Form).filter(Form.slug == slug).first()
    if form_row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found")
    return form_row


def _resolve_tracking(payload: TrackingFields) -> dict:
    """Payload wins; everything else falls back to parsing the host page URL."""
    resolved = {key: getattr(payload, key, None) for key in TRACKING_KEYS}
    url = payload.host_page_url or payload.landing_url
    parsed_params: dict[str, str] = {}
    if url:
        try:
            parsed_params = {k.lower(): v for k, v in parse_qsl(urlsplit(url).query)}
        except ValueError:
            parsed_params = {}
    for key in TRACKING_KEYS:
        if not resolved[key] and parsed_params.get(key):
            resolved[key] = parsed_params[key]

    if not payload.referrer and parsed_params.get("ref"):
        resolved["referrer"] = parsed_params["ref"]
    else:
        resolved["referrer"] = payload.referrer

    resolved["landing_url"] = payload.landing_url or payload.host_page_url
    resolved["host_page_url"] = payload.host_page_url
    resolved["host_origin"] = payload.host_origin or _origin_of(payload.host_page_url)
    resolved["embed_mode"] = payload.embed_mode
    resolved["fbp"] = payload.fbp
    resolved["fbc"] = payload.fbc
    return resolved


def _origin_of(url: str | None) -> str | None:
    if not url:
        return None
    try:
        parsed = urlsplit(url)
    except ValueError:
        return None
    if not parsed.scheme or not parsed.netloc:
        return None
    return f"{parsed.scheme}://{parsed.netloc}".lower()


def _check_origin(request: Request, db: Session, organization_id: str) -> tuple[str | None, list[str]]:
    origin = request.headers.get("origin")
    allowed = allowed_hosts(db, organization_id)
    enforce_public_origin(origin, allowed)
    return origin, allowed


@router.post("/sessions", status_code=status.HTTP_201_CREATED)
def create_session(
    payload: SessionCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    form_row = _load_form(db, payload.form.strip().lower())
    ip = client_ip(request)
    limiter.check(f"public-session|{ip}", limit=60, window_seconds=60)

    origin, allowed = _check_origin(request, db, form_row.organization_id)
    tracking = _resolve_tracking(payload)

    session = FormSession(
        organization_id=form_row.organization_id,
        form_id=form_row.id,
        status="started",
        started_at=datetime.utcnow(),
        **{key: value for key, value in tracking.items() if value is not None},
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    return JSONResponse(
        status_code=status.HTTP_201_CREATED,
        content={"session_id": session.id},
        headers=cors_headers(origin, allowed),
    )


@router.post("/sessions/{session_id}/submit")
def submit_session(
    session_id: str,
    payload: SessionSubmitRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    session = db.get(FormSession, session_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")

    form_row = db.get(Form, session.form_id)
    assert form_row is not None

    ip = client_ip(request)
    limiter.check(f"public-submit|{ip}", limit=30, window_seconds=60)
    origin, allowed = _check_origin(request, db, session.organization_id)

    tracking = _resolve_tracking(payload)
    for key, value in tracking.items():
        if value is not None:
            setattr(session, key, value)

    session.answers = payload.answers
    session.submitted_at = datetime.utcnow()

    outcome, matched_rule = evaluate(form_row.rules, payload.answers)
    session.outcome = outcome
    session.status = "submitted"

    lead = Lead(
        organization_id=session.organization_id,
        form_id=form_row.id,
        form_session_id=session.id,
        name=payload.name,
        email=str(payload.email).lower() if payload.email else None,
        phone=payload.phone,
        outcome=outcome,
        rule_matched=matched_rule,
    )
    db.add(lead)
    db.flush()

    source = LeadSource(
        organization_id=session.organization_id,
        form_session_id=session.id,
        lead_id=lead.id,
        utm_source=session.utm_source,
        utm_medium=session.utm_medium,
        utm_campaign=session.utm_campaign,
        utm_content=session.utm_content,
        utm_term=session.utm_term,
        fbclid=session.fbclid,
        gclid=session.gclid,
        referrer=session.referrer,
        landing_url=session.landing_url,
        host_page_url=session.host_page_url,
        host_origin=session.host_origin,
        embed_mode=session.embed_mode,
        fbp=session.fbp,
        fbc=session.fbc,
    )
    db.add(source)
    db.commit()

    return JSONResponse(
        content={
            "ok": True,
            "outcome": outcome,
            "next_step": next_step_for(outcome),
            "lead_id": lead.id,
        },
        headers=cors_headers(origin, allowed),
    )


@router.post("/bookings", status_code=status.HTTP_201_CREATED)
async def create_booking(
    payload: BookingCreateRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    session = db.get(FormSession, payload.session_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")

    ip = client_ip(request)
    limiter.check(f"public-booking|{ip}", limit=30, window_seconds=60)
    origin, allowed = _check_origin(request, db, session.organization_id)

    # The booking_token / calendar gate stays server-side qualified only.
    if session.outcome != "qualified":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only qualified leads can book",
        )

    form_row = db.get(Form, session.form_id)
    assert form_row is not None

    lead = (
        db.query(Lead)
        .filter(Lead.form_session_id == session.id)
        .order_by(Lead.created_at.desc())
        .first()
    )
    if lead is None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Submit the form before booking")

    meta = get_or_create_meta_integration(db, session.organization_id)

    booking = Booking(
        organization_id=session.organization_id,
        lead_id=lead.id,
        form_id=form_row.id,
        meeting=payload.meeting or "Discovery call",
        start_time=payload.start_time,
        duration_min=payload.duration_min,
        timezone=payload.timezone or "Asia/Kolkata",
        status="confirmed",
        qualified=True,
        booking_token=new_booking_token(),
    )
    db.add(booking)
    db.flush()

    event_id = deterministic_event_id(booking.id)
    browser_event = effective_browser_event(meta, "QualifiedBooking")
    event = ConversionEvent(
        organization_id=session.organization_id,
        booking_id=booking.id,
        event_name="QualifiedBooking",
        event_id=event_id,
        pixel_status="pending" if browser_event else "skipped",
        capi_status="skipped",
    )
    db.add(event)
    db.flush()

    # Best-effort CAPI send, attributed to the host page — never blocks booking.
    from ..services.capi import send_qualified_booking_capi

    event.capi_status = await send_qualified_booking_capi(db, booking, session, event)
    db.commit()

    logger.info("Booking %s created for session %s", booking.id, session.id)

    return JSONResponse(
        status_code=status.HTTP_201_CREATED,
        content={
            "ok": True,
            "booking_id": booking.id,
            "booking_token": booking.booking_token,
            "event_id": event_id,
            "status": booking.status,
            "qualified": booking.qualified,
        },
        headers=cors_headers(origin, allowed),
    )


def _qualified_booking_event(db: Session, booking_id: str) -> tuple[Booking, ConversionEvent, TrackingIntegration]:
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    event = (
        db.query(ConversionEvent)
        .filter(ConversionEvent.booking_id == booking.id)
        .order_by(ConversionEvent.created_at.asc())
        .first()
    )
    if event is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No conversion event for this booking")
    meta = get_or_create_meta_integration(db, booking.organization_id)
    return booking, event, meta


@router.get("/bookings/{booking_id}/pixel-payload")
def pixel_payload(
    booking_id: str,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = client_ip(request)
    limiter.check(f"pixel-payload|{ip}", limit=120, window_seconds=60)

    booking, event, meta = _qualified_booking_event(db, booking_id)
    mapping = meta.event_mapping or {}
    qualified_cfg = mapping.get("QualifiedBooking") if isinstance(mapping, dict) else None
    qb_enabled = True
    if isinstance(qualified_cfg, dict):
        qb_enabled = bool(qualified_cfg.get("enabled", True))

    should_fire = (
        booking.status == "confirmed"
        and booking.qualified
        and event.pixel_status != "fired"
        and qb_enabled
    )
    # A disabled QualifiedBooking is never exposed to the browser at all.
    event_name = effective_browser_event(meta, "QualifiedBooking") if qb_enabled else ""

    origin = request.headers.get("origin")
    allowed = allowed_hosts(db, booking.organization_id)
    return JSONResponse(
        content={"event_name": event_name, "event_id": event.event_id, "should_fire": should_fire},
        headers=cors_headers(origin, allowed),
    )


@router.post("/bookings/{booking_id}/pixel-fired")
def pixel_fired(
    booking_id: str,
    request: Request,
    db: Session = Depends(get_db),
):
    ip = client_ip(request)
    limiter.check(f"pixel-fired|{ip}", limit=120, window_seconds=60)

    booking, event, _meta = _qualified_booking_event(db, booking_id)

    already = event.pixel_status == "fired"
    if not already:
        event.pixel_status = "fired"
        event.fired_at = datetime.utcnow()
        db.commit()

    origin = request.headers.get("origin")
    allowed = allowed_hosts(db, booking.organization_id)
    return JSONResponse(
        content={"ok": True, "already_fired": already},
        headers=cors_headers(origin, allowed),
    )
