from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import allowed_hosts, normalize_domain_or_400, require_role
from ..models import AllowedDomain, EmbedInstallation, EmbedSettings, Form, OrganizationMember
from ..ratelimit import client_ip, limiter
from ..schemas.install import (
    DomainCreate,
    DomainResponse,
    EmbedSettingsResponse,
    EmbedSettingsUpdate,
    InstallTestRequest,
    InstallTestResponse,
    InstallationResponse,
)
from ..services.domains import DomainError, normalize_domain
from ..services.install import verify_url
from ..services.ssrf import SSRFError

router = APIRouter(prefix="/api/v1/install", tags=["install"])


@router.get("/domains", response_model=list[DomainResponse])
def list_domains(
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(AllowedDomain)
        .filter(AllowedDomain.organization_id == member.organization_id)
        .order_by(AllowedDomain.created_at.asc())
        .all()
    )
    return [
        DomainResponse(
            id=row.id,
            domain=row.domain,
            status=row.status,
            last_seen_at=row.last_seen_at,
            created_at=row.created_at,
        )
        for row in rows
    ]


@router.post("/domains", response_model=DomainResponse, status_code=status.HTTP_201_CREATED)
def create_domain(
    payload: DomainCreate,
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    domain = normalize_domain_or_400(payload.domain)
    exists = (
        db.query(AllowedDomain)
        .filter(
            AllowedDomain.organization_id == member.organization_id,
            AllowedDomain.domain == domain,
        )
        .first()
    )
    if exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Domain already added")
    row = AllowedDomain(organization_id=member.organization_id, domain=domain, status="pending")
    db.add(row)
    db.commit()
    db.refresh(row)
    return DomainResponse(
        id=row.id,
        domain=row.domain,
        status=row.status,
        last_seen_at=row.last_seen_at,
        created_at=row.created_at,
    )


@router.delete("/domains/{domain_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_domain(
    domain_id: str,
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    row = (
        db.query(AllowedDomain)
        .filter(
            AllowedDomain.id == domain_id,
            AllowedDomain.organization_id == member.organization_id,
        )
        .first()
    )
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Domain not found")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _settings_or_create(db: Session, organization_id: str, form_id: str) -> EmbedSettings:
    row = (
        db.query(EmbedSettings)
        .filter(EmbedSettings.organization_id == organization_id, EmbedSettings.form_id == form_id)
        .first()
    )
    if row is None:
        row = EmbedSettings(organization_id=organization_id, form_id=form_id)
        db.add(row)
        db.commit()
        db.refresh(row)
    return row


def _validate_form(db: Session, organization_id: str, form_id: str) -> Form:
    form = (
        db.query(Form)
        .filter(Form.id == form_id, Form.organization_id == organization_id)
        .first()
    )
    if form is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found")
    return form


@router.get("/settings", response_model=EmbedSettingsResponse)
def get_settings_route(
    form_id: str = Query(...),
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    _validate_form(db, member.organization_id, form_id)
    row = _settings_or_create(db, member.organization_id, form_id)
    return EmbedSettingsResponse(
        form_id=row.form_id,
        mode=row.mode,
        theme=row.theme,
        hide_header=row.hide_header,
        button_text=row.button_text,
        button_position=row.button_position,
    )


@router.put("/settings", response_model=EmbedSettingsResponse)
def update_settings_route(
    payload: EmbedSettingsUpdate,
    form_id: str = Query(...),
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    _validate_form(db, member.organization_id, form_id)
    row = _settings_or_create(db, member.organization_id, form_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    row.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(row)
    return EmbedSettingsResponse(
        form_id=row.form_id,
        mode=row.mode,
        theme=row.theme,
        hide_header=row.hide_header,
        button_text=row.button_text,
        button_position=row.button_position,
    )


@router.post("/test", response_model=InstallTestResponse)
async def test_installation(
    payload: InstallTestRequest,
    request: Request,
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    limiter.check(f"install-test|{client_ip(request)}", limit=10, window_seconds=60)

    hosts = allowed_hosts(db, member.organization_id)
    try:
        result = await verify_url(payload.url, member.organization_id, db, hosts)
    except SSRFError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except DomainError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    return InstallTestResponse(
        script_found=result.script_found,
        domain_allowed=result.domain_allowed,
        form_exists_and_published=result.form_exists_and_published,
        detected_form_slug=result.detected_form_slug,
        page_title=result.page_title,
    )


@router.get("/installations", response_model=list[InstallationResponse])
def list_installations(
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(EmbedInstallation)
        .filter(EmbedInstallation.organization_id == member.organization_id)
        .order_by(EmbedInstallation.last_seen_at.desc())
        .all()
    )
    return [
        InstallationResponse(
            id=row.id,
            domain=row.domain,
            page_url=row.page_url,
            script_version=row.script_version,
            pixel_found=row.pixel_found,
            pixel_id_detected=row.pixel_id_detected,
            pixel_id_matches=row.pixel_id_matches,
            fbp_readable=row.fbp_readable,
            first_seen_at=row.first_seen_at,
            last_seen_at=row.last_seen_at,
        )
        for row in rows
    ]
