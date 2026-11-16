import logging

import httpx
from sqlalchemy.orm import Session

from ..models import Booking, ConversionEvent, FormSession, Lead
from .embed import build_capi_event, effective_browser_event, get_or_create_meta_integration

logger = logging.getLogger("calforads.capi")

GRAPH_URL = "https://graph.facebook.com/v19.0/{pixel_id}/events"
TIMEOUT_SECONDS = 4.0


async def send_qualified_booking_capi(db: Session, booking: Booking, session: FormSession, event: ConversionEvent) -> str:
    """Best-effort CAPI send for a confirmed, qualified booking.

    Returns the capi_status to persist: 'sent', 'failed', or 'skipped'.
    Skips (never sends) when the QualifiedBooking event is disabled in event_mapping.
    """
    meta = get_or_create_meta_integration(db, booking.organization_id)

    browser_event = effective_browser_event(meta, "QualifiedBooking")
    if browser_event is None:
        return "skipped"
    if not meta.capi_token:
        return "skipped"

    lead = db.get(Lead, booking.lead_id)

    payload = build_capi_event(
        event_name=browser_event,
        event_id=event.event_id,
        # Host page is the attribution surface — never the calforads iframe URL.
        event_source_url=session.host_page_url or session.landing_url,
        email=lead.email if lead else None,
        phone=lead.phone if lead else None,
        fbp=session.fbp,
        fbc=session.fbc,
        utm_source=session.utm_source,
        utm_campaign=session.utm_campaign,
    )

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
            resp = await client.post(
                GRAPH_URL.format(pixel_id=meta.pixel_id or "unknown"),
                json={
                    "data": [payload],
                    "access_token": meta.capi_token,
                },
            )
        if resp.status_code == 200:
            logger.info("CAPI event %s sent for booking %s", event.event_id, booking.id)
            return "sent"
        logger.warning("CAPI rejected event %s (HTTP %s)", event.event_id, resp.status_code)
        return "failed"
    except httpx.HTTPError as exc:
        logger.warning("CAPI request failed for event %s: %s", event.event_id, exc)
        return "failed"
