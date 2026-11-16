from fastapi import Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from .database import get_db
from .models import AllowedDomain, OrganizationMember, User
from .security import decode_access_token
from .config import get_settings
from .services.domains import host_of_url, normalize_domain, domain_matches, DomainError

settings = get_settings()


def get_current_user(
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
    subject = decode_access_token(authorization.split(" ", 1)[1].strip())
    if not subject:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
    user = db.get(User, subject)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


def get_current_membership(
    request: Request,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OrganizationMember:
    requested_org = request.headers.get("x-organization-id")
    query = db.query(OrganizationMember).filter(OrganizationMember.user_id == user.id)
    if requested_org:
        member = query.filter(OrganizationMember.organization_id == requested_org).first()
        if member is None:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member of this organization")
        return member
    member = query.order_by(OrganizationMember.created_at.asc()).first()
    if member is None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No organization membership")
    return member


def require_role(*roles: str):
    def dependency(member: OrganizationMember = Depends(get_current_membership)) -> OrganizationMember:
        if member.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Requires one of roles: {', '.join(roles)}",
            )
        return member

    return dependency


def allowed_hosts(db: Session, organization_id: str) -> list[str]:
    rows = db.query(AllowedDomain).filter(AllowedDomain.organization_id == organization_id).all()
    return [row.domain for row in rows]


def is_allowed_origin(origin_or_host: str | None, allowed: list[str]) -> bool:
    if not origin_or_host:
        return True  # absent Origin = direct server-to-server / curl — allowed
    host = host_of_url(origin_or_host) if "://" in origin_or_host else origin_or_host.strip().lower().rstrip(".")
    if not host:
        return False
    calforads_host = host_of_url(settings.calforads_origin)
    if calforads_host and host == calforads_host:
        return True
    return any(domain_matches(allowed_domain, host) for allowed_domain in allowed)


def normalize_domain_or_400(raw: str) -> str:
    try:
        return normalize_domain(raw)
    except DomainError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


def cors_headers(origin, allowed, extra=None):
    """CORS headers for public embed endpoints — never '*', never credentials."""
    if not origin or not is_allowed_origin(origin, allowed):
        return {}
    headers = {
        "Access-Control-Allow-Origin": origin,
        "Vary": "Origin",
        "Access-Control-Allow-Credentials": "false",
    }
    if extra:
        headers.update(extra)
    return headers


def enforce_public_origin(origin, allowed):
    if origin and not is_allowed_origin(origin, allowed):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This origin is not allowed",
        )
