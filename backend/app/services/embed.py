import copy
import hashlib
from datetime import datetime

from sqlalchemy.orm import Session

from ..models import DEFAULT_EVENT_MAPPING, TrackingIntegration

KNOWN_EVENTS = tuple(DEFAULT_EVENT_MAPPING.keys())


def get_or_create_meta_integration(db: Session, organization_id: str) -> TrackingIntegration:
    meta = (
        db.query(TrackingIntegration)
        .filter(
            TrackingIntegration.organization_id == organization_id,
            TrackingIntegration.provider == "meta",
        )
        .first()
    )
    if meta is None:
        meta = TrackingIntegration(
            organization_id=organization_id,
            provider="meta",
            event_name="QualifiedBooking",
            pixel_mode="host_page",
            event_mapping=copy.deepcopy(DEFAULT_EVENT_MAPPING),
            map_to_standard_event=False,
            standard_event_name=None,
        )
        db.add(meta)
        db.commit()
        db.refresh(meta)
    if not meta.event_mapping:
        meta.event_mapping = copy.deepcopy(DEFAULT_EVENT_MAPPING)
    return meta


def mapping_is_valid(mapping: object) -> bool:
    if not isinstance(mapping, dict):
        return False
    for key, value in mapping.items():
        if key not in KNOWN_EVENTS:
            return False
        if not isinstance(value, dict):
            return False
        if not isinstance(value.get("meta_event"), str) or not value["meta_event"].strip():
            return False
        if not isinstance(value.get("enabled"), bool):
            return False
    return True


def event_meta(meta: TrackingIntegration, event_name: str) -> tuple[str, bool]:
    """Returns (meta_event_name, enabled) for a Calforads event after mapping."""
    mapping = meta.event_mapping or DEFAULT_EVENT_MAPPING
    configured = mapping.get(event_name)
    if isinstance(configured, dict):
        return configured.get("meta_event", event_name), bool(configured.get("enabled", True))
    return event_name, True


def effective_browser_event(meta: TrackingIntegration, event_name: str) -> str | None:
    """The event name the browser should fire, or None if the event is disabled."""
    meta_event, enabled = event_meta(meta, event_name)
    if not enabled:
        return None
    if meta.map_to_standard_event and event_name == "QualifiedBooking" and meta.standard_event_name:
        return meta.standard_event_name
    return meta_event


def public_event_mapping(meta: TrackingIntegration) -> dict[str, bool]:
    mapping = meta.event_mapping or DEFAULT_EVENT_MAPPING
    return {name: bool(cfg.get("enabled", True)) for name, cfg in mapping.items() if isinstance(cfg, dict)}


def deterministic_event_id(booking_id: str) -> str:
    digest = hashlib.sha256(booking_id.encode("utf-8")).hexdigest()
    return f"cfa_booking_{digest[:16]}"


def _hash_meta_value(value: str | None) -> str | None:
    if not value:
        return None
    return hashlib.sha256(value.strip().lower().encode("utf-8")).hexdigest()


def build_capi_event(
    *,
    event_name: str,
    event_id: str,
    event_source_url: str | None,
    email: str | None,
    phone: str | None,
    fbp: str | None,
    fbc: str | None,
    utm_source: str | None = None,
    utm_campaign: str | None = None,
) -> dict:
    """Build a Meta Conversions API event payload. Not sent here — ready for the CAPI client."""
    user_data: dict[str, object] = {}
    email_hash = _hash_meta_value(email)
    phone_hash = _hash_meta_value("".join(ch for ch in (phone or "") if ch.isdigit()) or None)
    if email_hash:
        user_data["em"] = [email_hash]
    if phone_hash:
        user_data["ph"] = [phone_hash]
    if fbp:
        user_data["fbp"] = fbp
    if fbc:
        user_data["fbc"] = fbc

    payload = {
        "event_name": event_name,
        "event_time": int(datetime.utcnow().timestamp()),
        "event_id": event_id,
        "action_source": "website",
        "user_data": user_data,
        "custom_data": {},
    }
    if event_source_url:
        payload["event_source_url"] = event_source_url
    custom: dict[str, str] = {}
    if utm_source:
        custom["utm_source"] = utm_source
    if utm_campaign:
        custom["utm_campaign"] = utm_campaign
    if custom:
        payload["custom_data"] = custom
    return payload
