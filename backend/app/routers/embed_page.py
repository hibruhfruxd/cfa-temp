from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import FileResponse, HTMLResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import allowed_hosts
from ..models import Form

router = APIRouter(prefix="/embed", tags=["embed"])

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"


@router.get("/embed.js", include_in_schema=False)
def embed_js():
    return FileResponse(
        STATIC_DIR / "embed.js",
        media_type="application/javascript",
        headers={"Cache-Control": "public, max-age=300"},
    )


@router.get("/embed-form.js", include_in_schema=False)
def embed_form_js():
    return FileResponse(
        STATIC_DIR / "embed-form.js",
        media_type="application/javascript",
        headers={"Cache-Control": "public, max-age=300"},
    )


def _frame_ancestors(hosts: list[str]) -> str:
    if not hosts:
        return "frame-ancestors 'none'"
    sources = ["'self'"]
    for host in hosts:
        sources.append(f"https://{host}")
        sources.append(f"https://*.{host}")
        sources.append(f"http://{host}")
        sources.append(f"http://*.{host}")
    return "frame-ancestors " + " ".join(sources)


@router.get("/f/{slug}", response_class=HTMLResponse, include_in_schema=False)
def embed_frame(
    slug: str,
    request: Request,
    db: Session = Depends(get_db),
):
    form_row = db.query(Form).filter(Form.slug == slug.strip().lower()).first()
    if form_row is None or form_row.status != "published":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found")

    hosts = allowed_hosts(db, form_row.organization_id)
    csp = f"default-src 'self'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self' https:; img-src 'self' data:; {_frame_ancestors(hosts)}; base-uri 'none'; form-action 'none'"

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Qualification form — Calforads</title>
<style>
  :root {{ --ink: #111; --mut: #666; --line: #e8e8e8; --fill: #f6f6f6; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{ font: 14px/1.55 Inter, system-ui, -apple-system, sans-serif; background: #fff; color: var(--ink); padding: 24px 20px; }}
  h1 {{ font-size: 22px; letter-spacing: -0.02em; font-weight: 800; }}
  .sub {{ color: var(--mut); margin: 4px 0 18px; }}
  .opt {{ display: block; width: 100%; text-align: left; border: 1px solid var(--line); border-radius: 11px; padding: 13px 14px; margin-bottom: 10px; background: #fff; cursor: pointer; font: inherit; }}
  .opt[aria-checked="true"], .opt.selected {{ border-color: var(--ink); background: var(--ink); color: #fff; }}
  .btn {{ display: inline-block; border: 0; border-radius: 11px; background: var(--ink); color: #fff; font-weight: 650; padding: 12px 18px; cursor: pointer; font: inherit; margin-top: 8px; }}
  .muted {{ color: var(--mut); font-size: 12px; margin-top: 14px; }}
  .bar {{ height: 4px; background: var(--fill); border-radius: 4px; margin: 10px 0 18px; overflow: hidden; }}
  .bar > div {{ height: 100%; background: var(--ink); width: 0%; transition: width .2s; }}
</style>
</head>
<body>
<div id="root" data-form="{form_row.slug}"></div>
<script src="/embed/embed-form.js" defer></script>
</body>
</html>"""
    return HTMLResponse(
        content=html,
        headers={
            "Content-Security-Policy": csp,
            # No X-Frame-Options here by design — frame-ancestors owns framing.
            "Cache-Control": "private, no-store",
        },
    )
