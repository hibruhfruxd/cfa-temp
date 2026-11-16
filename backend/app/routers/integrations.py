from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import require_role
from ..models import OrganizationMember
from ..schemas.install import MetaEventsResponse, MetaEventsUpdate
from ..services.embed import get_or_create_meta_integration, mapping_is_valid

router = APIRouter(prefix="/api/v1/integrations", tags=["integrations"])


@router.get("/meta/events", response_model=MetaEventsResponse)
def get_meta_events(
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    meta = get_or_create_meta_integration(db, member.organization_id)
    return MetaEventsResponse(
        pixel_id=meta.pixel_id,
        pixel_mode=meta.pixel_mode,
        event_mapping=meta.event_mapping,
        map_to_standard_event=meta.map_to_standard_event,
        standard_event_name=meta.standard_event_name,
    )


@router.put("/meta/events", response_model=MetaEventsResponse)
def put_meta_events(
    payload: MetaEventsUpdate,
    member: OrganizationMember = Depends(require_role("owner", "admin", "editor")),
    db: Session = Depends(get_db),
):
    meta = get_or_create_meta_integration(db, member.organization_id)

    if payload.pixel_mode is not None:
        meta.pixel_mode = payload.pixel_mode

    if payload.event_mapping is not None:
        if not mapping_is_valid(payload.event_mapping):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="event_mapping must map known Calforads events to {meta_event, enabled}",
            )
        meta.event_mapping = payload.event_mapping

    if payload.map_to_standard_event is not None:
        meta.map_to_standard_event = payload.map_to_standard_event

    if payload.standard_event_name is not None:
        meta.standard_event_name = payload.standard_event_name.strip() or None

    db.commit()
    db.refresh(meta)
    return MetaEventsResponse(
        pixel_id=meta.pixel_id,
        pixel_mode=meta.pixel_mode,
        event_mapping=meta.event_mapping,
        map_to_standard_event=meta.map_to_standard_event,
        standard_event_name=meta.standard_event_name,
    )
