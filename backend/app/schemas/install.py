from datetime import datetime

from pydantic import BaseModel, Field


class DomainCreate(BaseModel):
    domain: str = Field(min_length=1, max_length=253)


class DomainResponse(BaseModel):
    id: str
    domain: str
    status: str
    last_seen_at: datetime | None
    created_at: datetime


class EmbedSettingsResponse(BaseModel):
    form_id: str
    mode: str
    theme: str
    hide_header: bool
    button_text: str
    button_position: str


class EmbedSettingsUpdate(BaseModel):
    mode: str | None = Field(default=None, pattern="^(inline|popup|floating)$")
    theme: str | None = Field(default=None, pattern="^(light|dark|auto)$")
    hide_header: bool | None = None
    button_text: str | None = Field(default=None, min_length=1, max_length=60)
    button_position: str | None = Field(default=None, pattern="^(bottom-right|bottom-left|top-right|top-left)$")


class InstallTestRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2000)


class InstallTestResponse(BaseModel):
    script_found: bool
    domain_allowed: bool
    form_exists_and_published: bool
    detected_form_slug: str | None = None
    page_title: str | None = None


class InstallationResponse(BaseModel):
    id: str
    domain: str
    page_url: str
    script_version: str | None
    pixel_found: bool
    pixel_id_detected: str | None
    pixel_id_matches: bool
    fbp_readable: bool
    first_seen_at: datetime
    last_seen_at: datetime


class MetaEventsResponse(BaseModel):
    pixel_id: str | None
    pixel_mode: str
    event_mapping: dict
    map_to_standard_event: bool
    standard_event_name: str | None


class MetaEventsUpdate(BaseModel):
    pixel_mode: str | None = Field(default=None, pattern="^(host_page|calforads_page|both)$")
    event_mapping: dict | None = None
    map_to_standard_event: bool | None = None
    standard_event_name: str | None = Field(default=None, max_length=120)
