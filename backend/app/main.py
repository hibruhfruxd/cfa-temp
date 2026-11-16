from fastapi import FastAPI

from .middleware import EmbedSecurityMiddleware
from .routers import auth, embed_page, install, integrations, public_embed, public_funnel

app = FastAPI(
    title="Calforads API",
    version="1.0.0",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

app.add_middleware(EmbedSecurityMiddleware)

app.include_router(auth.router)
app.include_router(install.router)
app.include_router(integrations.router)
app.include_router(public_embed.router)
app.include_router(public_funnel.router)
app.include_router(embed_page.router)


@app.get("/healthz", include_in_schema=False)
def healthz():
    return {"ok": True}
