from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .base import Base, CreatedAtMixin, IdMixin, TimestampMixin

# Portable JSON type — JSONB on Postgres, plain JSON elsewhere.
Json = JSON().with_variant(JSONB(), "postgresql")

DEFAULT_EVENT_MAPPING = {
    "CalforadsFormStarted": {"meta_event": "CalforadsFormStarted", "enabled": True},
    "CalforadsFormSubmitted": {"meta_event": "CalforadsFormSubmitted", "enabled": True},
    "CalforadsQualified": {"meta_event": "CalforadsQualified", "enabled": True},
    "CalforadsDisqualified": {"meta_event": "CalforadsDisqualified", "enabled": False},
    "CalforadsBookingInitiated": {"meta_event": "CalforadsBookingInitiated", "enabled": True},
    "QualifiedBooking": {"meta_event": "QualifiedBooking", "enabled": True},
}


class Form(IdMixin, TimestampMixin, Base):
    __tablename__ = "forms"

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="draft")
    rules: Mapped[dict | None] = mapped_column(Json, nullable=True)


class FormSession(IdMixin, CreatedAtMixin, Base):
    __tablename__ = "form_sessions"

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    form_id: Mapped[str] = mapped_column(ForeignKey("forms.id"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="started")
    outcome: Mapped[str | None] = mapped_column(String(20), nullable=True)
    answers: Mapped[dict | None] = mapped_column(Json, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    utm_source: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_medium: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_campaign: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_content: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_term: Mapped[str | None] = mapped_column(String(200), nullable=True)
    fbclid: Mapped[str | None] = mapped_column(String(500), nullable=True)
    gclid: Mapped[str | None] = mapped_column(String(500), nullable=True)
    referrer: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    landing_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)

    host_page_url: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    host_origin: Mapped[str | None] = mapped_column(String(500), nullable=True)
    embed_mode: Mapped[str | None] = mapped_column(String(20), nullable=True)
    fbp: Mapped[str | None] = mapped_column(String(200), nullable=True)
    fbc: Mapped[str | None] = mapped_column(String(500), nullable=True)


class LeadSource(IdMixin, CreatedAtMixin, Base):
    __tablename__ = "lead_sources"

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    form_session_id: Mapped[str] = mapped_column(ForeignKey("form_sessions.id"), nullable=False, index=True)
    lead_id: Mapped[str | None] = mapped_column(ForeignKey("leads.id"), nullable=True, index=True)

    utm_source: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_medium: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_campaign: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_content: Mapped[str | None] = mapped_column(String(200), nullable=True)
    utm_term: Mapped[str | None] = mapped_column(String(200), nullable=True)
    fbclid: Mapped[str | None] = mapped_column(String(500), nullable=True)
    gclid: Mapped[str | None] = mapped_column(String(500), nullable=True)
    referrer: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    landing_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)

    host_page_url: Mapped[str | None] = mapped_column(String(2000), nullable=True)
    host_origin: Mapped[str | None] = mapped_column(String(500), nullable=True)
    embed_mode: Mapped[str | None] = mapped_column(String(20), nullable=True)
    fbp: Mapped[str | None] = mapped_column(String(200), nullable=True)
    fbc: Mapped[str | None] = mapped_column(String(500), nullable=True)


class Lead(IdMixin, TimestampMixin, Base):
    __tablename__ = "leads"

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    form_id: Mapped[str] = mapped_column(ForeignKey("forms.id"), nullable=False, index=True)
    form_session_id: Mapped[str] = mapped_column(ForeignKey("form_sessions.id"), nullable=False, index=True)
    name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    email: Mapped[str | None] = mapped_column(String(320), nullable=True, index=True)
    phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    outcome: Mapped[str] = mapped_column(String(20), nullable=False)
    rule_matched: Mapped[str | None] = mapped_column(String(200), nullable=True)


class Booking(IdMixin, TimestampMixin, Base):
    __tablename__ = "bookings"

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    lead_id: Mapped[str] = mapped_column(ForeignKey("leads.id"), nullable=False, index=True)
    form_id: Mapped[str] = mapped_column(ForeignKey("forms.id"), nullable=False, index=True)
    meeting: Mapped[str] = mapped_column(String(120), nullable=False, default="Discovery call")
    location: Mapped[str] = mapped_column(String(120), nullable=False, default="Google Meet")
    start_time: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    duration_min: Mapped[int] = mapped_column(Integer, nullable=False, default=30)
    timezone: Mapped[str] = mapped_column(String(60), nullable=False, default="Asia/Kolkata")
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="confirmed")
    qualified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    booking_token: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)

    conversion_events: Mapped[list["ConversionEvent"]] = relationship(
        back_populates="booking", cascade="all, delete-orphan"
    )


class ConversionEvent(IdMixin, TimestampMixin, Base):
    __tablename__ = "conversion_events"

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    booking_id: Mapped[str] = mapped_column(ForeignKey("bookings.id"), nullable=False, index=True)
    event_name: Mapped[str] = mapped_column(String(120), nullable=False)
    event_id: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    pixel_status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    capi_status: Mapped[str] = mapped_column(String(20), nullable=False, default="skipped")
    fired_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    booking: Mapped[Booking] = relationship(back_populates="conversion_events")


class TrackingIntegration(IdMixin, TimestampMixin, Base):
    __tablename__ = "tracking_integrations"

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    provider: Mapped[str] = mapped_column(String(40), nullable=False, default="meta")
    pixel_id: Mapped[str | None] = mapped_column(String(60), nullable=True)
    capi_token: Mapped[str | None] = mapped_column(String(500), nullable=True)
    event_name: Mapped[str] = mapped_column(String(120), nullable=False, default="QualifiedBooking")

    pixel_mode: Mapped[str] = mapped_column(String(20), nullable=False, default="host_page", server_default=text("'host_page'"))
    event_mapping: Mapped[dict] = mapped_column(Json, nullable=False, default=lambda: dict(DEFAULT_EVENT_MAPPING))
    map_to_standard_event: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default=text("0"))
    standard_event_name: Mapped[str | None] = mapped_column(String(120), nullable=True)


__all__ = [
    "Form",
    "FormSession",
    "LeadSource",
    "Lead",
    "Booking",
    "ConversionEvent",
    "TrackingIntegration",
    "DEFAULT_EVENT_MAPPING",
    "Json",
]
