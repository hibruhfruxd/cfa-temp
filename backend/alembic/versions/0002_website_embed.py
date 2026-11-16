"""website embed: allowed_domains, embed_settings, embed_installations;
extend tracking_integrations (pixel_mode, event_mapping, map_to_standard_event, standard_event_name);
extend form_sessions / lead_sources (host_* capture)

Revision ID: 0002_website_embed
Revises: 0001_initial
Create Date: 2026-11-16

Notes:
- event_mapping defaults live at the application layer (app/services/embed.py); existing rows
  keep NULL until the integration is next saved or read, and every read path falls back to
  DEFAULT_EVENT_MAPPING when the column is empty.
"""
from alembic import op
import sqlalchemy as sa

revision = "0002_website_embed"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "allowed_domains",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("domain", sa.String(253), nullable=False),
        sa.Column("status", sa.String(20), nullable=False, server_default="pending"),
        sa.Column("last_seen_at", sa.DateTime(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("organization_id", "domain", name="uq_allowed_domain_org_domain"),
    )
    op.create_index("ix_allowed_domains_org", "allowed_domains", ["organization_id"])

    op.create_table(
        "embed_settings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("form_id", sa.String(36), sa.ForeignKey("forms.id"), nullable=False),
        sa.Column("mode", sa.String(20), nullable=False, server_default="inline"),
        sa.Column("theme", sa.String(10), nullable=False, server_default="auto"),
        sa.Column("hide_header", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("button_text", sa.String(60), nullable=False, server_default="Book a call"),
        sa.Column("button_position", sa.String(20), nullable=False, server_default="bottom-right"),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("organization_id", "form_id", name="uq_embed_settings_org_form"),
    )
    op.create_index("ix_embed_settings_org", "embed_settings", ["organization_id"])
    op.create_index("ix_embed_settings_form", "embed_settings", ["form_id"])

    op.create_table(
        "embed_installations",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("organization_id", sa.String(36), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("domain", sa.String(253), nullable=False),
        sa.Column("page_url", sa.String(2000), nullable=False),
        sa.Column("script_version", sa.String(40), nullable=True),
        sa.Column("pixel_found", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("pixel_id_detected", sa.String(60), nullable=True),
        sa.Column("pixel_id_matches", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("fbp_readable", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("first_seen_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("last_seen_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("organization_id", "page_url", name="uq_embed_installations_org_page"),
    )
    op.create_index("ix_embed_installations_org", "embed_installations", ["organization_id"])
    op.create_index("ix_embed_installations_domain", "embed_installations", ["domain"])

    op.add_column(
        "tracking_integrations",
        sa.Column("pixel_mode", sa.String(20), nullable=False, server_default=sa.text("'host_page'")),
    )
    op.add_column(
        "tracking_integrations",
        sa.Column("event_mapping", sa.JSON(), nullable=True),
    )
    op.add_column(
        "tracking_integrations",
        sa.Column("map_to_standard_event", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column(
        "tracking_integrations",
        sa.Column("standard_event_name", sa.String(120), nullable=True),
    )

    for table in ("form_sessions", "lead_sources"):
        op.add_column(table, sa.Column("host_page_url", sa.String(2000), nullable=True))
        op.add_column(table, sa.Column("host_origin", sa.String(500), nullable=True))
        op.add_column(table, sa.Column("embed_mode", sa.String(20), nullable=True))
        op.add_column(table, sa.Column("fbp", sa.String(200), nullable=True))
        op.add_column(table, sa.Column("fbc", sa.String(500), nullable=True))


def downgrade() -> None:
    for table in ("lead_sources", "form_sessions"):
        op.drop_column(table, "fbc")
        op.drop_column(table, "fbp")
        op.drop_column(table, "embed_mode")
        op.drop_column(table, "host_origin")
        op.drop_column(table, "host_page_url")

    op.drop_column("tracking_integrations", "standard_event_name")
    op.drop_column("tracking_integrations", "map_to_standard_event")
    op.drop_column("tracking_integrations", "event_mapping")
    op.drop_column("tracking_integrations", "pixel_mode")

    op.drop_table("embed_installations")
    op.drop_table("embed_settings")
    op.drop_table("allowed_domains")
