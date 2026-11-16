from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base, CreatedAtMixin, IdMixin, TimestampMixin


class AllowedDomain(IdMixin, CreatedAtMixin, Base):
    __tablename__ = "allowed_domains"
    __table_args__ = (UniqueConstraint("organization_id", "domain", name="uq_allowed_domain_org_domain"),)

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    domain: Mapped[str] = mapped_column(String(253), nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    last_seen_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class EmbedSettings(IdMixin, TimestampMixin, Base):
    __tablename__ = "embed_settings"
    __table_args__ = (UniqueConstraint("organization_id", "form_id", name="uq_embed_settings_org_form"),)

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    form_id: Mapped[str] = mapped_column(ForeignKey("forms.id"), nullable=False, index=True)
    mode: Mapped[str] = mapped_column(String(20), nullable=False, default="inline")
    theme: Mapped[str] = mapped_column(String(10), nullable=False, default="auto")
    hide_header: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    button_text: Mapped[str] = mapped_column(String(60), nullable=False, default="Book a call")
    button_position: Mapped[str] = mapped_column(String(20), nullable=False, default="bottom-right")


class EmbedInstallation(IdMixin, Base):
    __tablename__ = "embed_installations"
    __table_args__ = (UniqueConstraint("organization_id", "page_url", name="uq_embed_installations_org_page"),)

    organization_id: Mapped[str] = mapped_column(ForeignKey("organizations.id"), nullable=False, index=True)
    domain: Mapped[str] = mapped_column(String(253), nullable=False, index=True)
    page_url: Mapped[str] = mapped_column(String(2000), nullable=False)
    script_version: Mapped[str | None] = mapped_column(String(40), nullable=True)
    pixel_found: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    pixel_id_detected: Mapped[str | None] = mapped_column(String(60), nullable=True)
    pixel_id_matches: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    fbp_readable: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    first_seen_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


__all__ = ["AllowedDomain", "EmbedSettings", "EmbedInstallation"]
