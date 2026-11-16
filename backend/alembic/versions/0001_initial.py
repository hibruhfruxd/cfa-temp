"""initial schema

Revision ID: 0001_initial
Revises:
Create Date: 2026-11-16
"""
from alembic import op
import sqlalchemy as sa

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "organizations",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    op.create_table(
        "users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("email", sa.String(320), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("password_hash", sa.String(512), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("email", name="uq_users_email"),
    )
    op.create_index("ix_users_email", "users", ["email"])
    op.create_table(
        "organization_members",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("role", sa.String(20), nullable=False, server_default="owner"),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("organization_id", "user_id", name="uq_org_member"),
    )
    op.create_index("ix_organization_members_org", "organization_members", ["organization_id"])
    op.create_index("ix_organization_members_user", "organization_members", ["user_id"])

    op.create_table(
        "forms",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("slug", sa.String(120), nullable=False),
        sa.Column("status", sa.String(20), nullable=False, server_default="draft"),
        sa.Column("rules", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("slug", name="uq_forms_slug"),
    )
    op.create_index("ix_forms_org", "forms", ["organization_id"])
    op.create_index("ix_forms_slug", "forms", ["slug"])

    op.create_table(
        "form_sessions",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("form_id", sa.String(36), sa.ForeignKey("forms.id"), nullable=False),
        sa.Column("status", sa.String(20), nullable=False, server_default="started"),
        sa.Column("outcome", sa.String(20), nullable=True),
        sa.Column("answers", sa.JSON(), nullable=True),
        sa.Column("started_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("submitted_at", sa.DateTime(), nullable=True),
        sa.Column("utm_source", sa.String(200), nullable=True),
        sa.Column("utm_medium", sa.String(200), nullable=True),
        sa.Column("utm_campaign", sa.String(200), nullable=True),
        sa.Column("utm_content", sa.String(200), nullable=True),
        sa.Column("utm_term", sa.String(200), nullable=True),
        sa.Column("fbclid", sa.String(500), nullable=True),
        sa.Column("gclid", sa.String(500), nullable=True),
        sa.Column("referrer", sa.String(1000), nullable=True),
        sa.Column("landing_url", sa.String(1000), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_form_sessions_org", "form_sessions", ["organization_id"])
    op.create_index("ix_form_sessions_form", "form_sessions", ["form_id"])

    op.create_table(
        "leads",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("form_id", sa.String(36), sa.ForeignKey("forms.id"), nullable=False),
        sa.Column("form_session_id", sa.String(36), sa.ForeignKey("form_sessions.id"), nullable=False),
        sa.Column("name", sa.String(200), nullable=True),
        sa.Column("email", sa.String(320), nullable=True),
        sa.Column("phone", sa.String(50), nullable=True),
        sa.Column("outcome", sa.String(20), nullable=False),
        sa.Column("rule_matched", sa.String(200), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_leads_org", "leads", ["organization_id"])
    op.create_index("ix_leads_form", "leads", ["form_id"])
    op.create_index("ix_leads_session", "leads", ["form_session_id"])
    op.create_index("ix_leads_email", "leads", ["email"])

    op.create_table(
        "lead_sources",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("form_session_id", sa.String(36), sa.ForeignKey("form_sessions.id"), nullable=False),
        sa.Column("lead_id", sa.String(36), sa.ForeignKey("leads.id"), nullable=True),
        sa.Column("utm_source", sa.String(200), nullable=True),
        sa.Column("utm_medium", sa.String(200), nullable=True),
        sa.Column("utm_campaign", sa.String(200), nullable=True),
        sa.Column("utm_content", sa.String(200), nullable=True),
        sa.Column("utm_term", sa.String(200), nullable=True),
        sa.Column("fbclid", sa.String(500), nullable=True),
        sa.Column("gclid", sa.String(500), nullable=True),
        sa.Column("referrer", sa.String(1000), nullable=True),
        sa.Column("landing_url", sa.String(1000), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_lead_sources_org", "lead_sources", ["organization_id"])
    op.create_index("ix_lead_sources_session", "lead_sources", ["form_session_id"])
    op.create_index("ix_lead_sources_lead", "lead_sources", ["lead_id"])

    op.create_table(
        "bookings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("lead_id", sa.String(36), sa.ForeignKey("leads.id"), nullable=False),
        sa.Column("form_id", sa.String(36), sa.ForeignKey("forms.id"), nullable=False),
        sa.Column("meeting", sa.String(120), nullable=False, server_default="Discovery call"),
        sa.Column("location", sa.String(120), nullable=False, server_default="Google Meet"),
        sa.Column("start_time", sa.DateTime(), nullable=False),
        sa.Column("duration_min", sa.Integer(), nullable=False, server_default="30"),
        sa.Column("timezone", sa.String(60), nullable=False, server_default="Asia/Kolkata"),
        sa.Column("status", sa.String(20), nullable=False, server_default="confirmed"),
        sa.Column("qualified", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("booking_token", sa.String(64), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("booking_token", name="uq_bookings_token"),
    )
    op.create_index("ix_bookings_org", "bookings", ["organization_id"])
    op.create_index("ix_bookings_lead", "bookings", ["lead_id"])
    op.create_index("ix_bookings_form", "bookings", ["form_id"])
    op.create_index("ix_bookings_token", "bookings", ["booking_token"])

    op.create_table(
        "conversion_events",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("booking_id", sa.String(36), sa.ForeignKey("bookings.id"), nullable=False),
        sa.Column("event_name", sa.String(120), nullable=False),
        sa.Column("event_id", sa.String(120), nullable=False),
        sa.Column("pixel_status", sa.String(20), nullable=False, server_default="pending"),
        sa.Column("capi_status", sa.String(20), nullable=False, server_default="skipped"),
        sa.Column("fired_at", sa.DateTime(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("event_id", name="uq_conversion_events_event_id"),
    )
    op.create_index("ix_conversion_events_org", "conversion_events", ["organization_id"])
    op.create_index("ix_conversion_events_booking", "conversion_events", ["booking_id"])
    op.create_index("ix_conversion_events_event_id", "conversion_events", ["event_id"])

    op.create_table(
        "tracking_integrations",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("provider", sa.String(40), nullable=False, server_default="meta"),
        sa.Column("pixel_id", sa.String(60), nullable=True),
        sa.Column("capi_token", sa.String(500), nullable=True),
        sa.Column("event_name", sa.String(120), nullable=False, server_default="QualifiedBooking"),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_tracking_integrations_org", "tracking_integrations", ["organization_id"])


def downgrade() -> None:
    op.drop_table("tracking_integrations")
    op.drop_table("conversion_events")
    op.drop_table("bookings")
    op.drop_table("lead_sources")
    op.drop_table("leads")
    op.drop_table("form_sessions")
    op.drop_table("forms")
    op.drop_table("organization_members")
    op.drop_table("users")
    op.drop_table("organizations")
