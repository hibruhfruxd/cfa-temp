from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class TrackingFields(BaseModel):
    utm_source: str | None = None
    utm_medium: str | None = None
    utm_campaign: str | None = None
    utm_content: str | None = None
    utm_term: str | None = None
    fbclid: str | None = None
    gclid: str | None = None
    referrer: str | None = None
    landing_url: str | None = None
    host_page_url: str | None = None
    host_origin: str | None = None
    embed_mode: str | None = Field(default=None, pattern="^(inline|popup|floating)$")
    fbp: str | None = None
    fbc: str | None = None


class SessionCreateRequest(TrackingFields):
    form: str = Field(min_length=1, max_length=120)


class SessionResponse(BaseModel):
    session_id: str


class SessionSubmitRequest(TrackingFields):
    answers: dict[str, str] = Field(default_factory=dict)
    name: str | None = Field(default=None, max_length=200)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=50)


class SessionSubmitResponse(BaseModel):
    ok: bool
    outcome: str
    next_step: str
    lead_id: str


class BookingCreateRequest(BaseModel):
    session_id: str
    start_time: datetime
    duration_min: int = Field(default=30, ge=5, le=480)
    email: EmailStr
    name: str | None = Field(default=None, max_length=200)
    phone: str | None = Field(default=None, max_length=50)
    meeting: str | None = Field(default=None, max_length=120)
    timezone: str | None = Field(default=None, max_length=60)


class BookingCreateResponse(BaseModel):
    ok: bool
    booking_id: str
    booking_token: str
    event_id: str
    status: str
    qualified: bool


class PixelPayloadResponse(BaseModel):
    event_name: str
    event_id: str
    should_fire: bool


class PixelFiredResponse(BaseModel):
    ok: bool
    already_fired: bool


class EmbedPingRequest(BaseModel):
    form: str = Field(min_length=1, max_length=120)
    page_url: str = Field(min_length=1, max_length=2000)
    script_version: str | None = Field(default=None, max_length=40)
    pixel_found: bool = False
    pixel_id_detected: str | None = Field(default=None, max_length=60)
    fbp_readable: bool = False


class EmbedPingResponse(BaseModel):
    ok: bool
    domain_allowed: bool
