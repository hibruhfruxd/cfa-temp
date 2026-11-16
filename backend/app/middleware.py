from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response
from sqlalchemy import select

from .database import SessionLocal
from .models import AllowedDomain
from .services.domains import host_of_url
from .config import get_settings

settings = get_settings()

PUBLIC_PREFIXES = ("/api/v1/public", "/embed")


def any_registered_host(host: str) -> bool:
    calforads_host = host_of_url(settings.calforads_origin)
    if calforads_host and host == calforads_host:
        return True
    with SessionLocal() as db:
        rows = db.execute(select(AllowedDomain.domain)).scalars().all()
    from .services.domains import domain_matches

    return any(domain_matches(domain, host) for domain in rows)


class EmbedSecurityMiddleware(BaseHTTPMiddleware):
    """1. Strip X-Frame-Options on /embed routes (frame-ancestors owns framing there).
    2. Answer preflight OPTIONS for public embed paths for registered origins only.
    3. Reject non-whitelisted origins on public paths (browsers then block reads).
    """

    async def dispatch(self, request: Request, call_next):
        is_public_embed_path = request.url.path.startswith(PUBLIC_PREFIXES)
        origin = request.headers.get("origin")
        host = host_of_url(origin) if origin else None

        if is_public_embed_path and request.method == "OPTIONS":
            if origin and host and any_registered_host(host):
                return Response(
                    status_code=204,
                    headers={
                        "Access-Control-Allow-Origin": origin,
                        "Vary": "Origin",
                        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Organization-Id",
                        "Access-Control-Allow-Credentials": "false",
                        "Access-Control-Max-Age": "600",
                    },
                )
            return Response(status_code=403)

        response = await call_next(request)

        if is_public_embed_path and "x-frame-options" in response.headers:
            del response.headers["x-frame-options"]
        return response
