# cfa-temp

Calforads — qualification-first booking infrastructure for Meta ads funnels.

## Layout

- `frontend/` — Next.js app (App Router, TypeScript, Tailwind CSS 4). Public site, auth, public funnel (`/f/[slug]`), and the `/app` dashboard. Runs on `npm run dev`.
- `backend/` — FastAPI + SQLAlchemy + Alembic. Org-scoped multi-tenant API: auth, forms/sessions/leads/bookings, conversion-event ledger, and the website-embed feature (`/api/v1/install/*`, `/api/v1/public/embed/*`) with SSRF-safe verification, per-org `frame-ancestors`, CORS allow-listing, and rate limits. Runs on `uvicorn app.main:app` from `backend/`.
- `ml/` — reserved for the ML/qualification services (placeholder).

## Quick start

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m pip install -r requirements.txt
python -m alembic upgrade head
python -m uvicorn app.main:app --reload
python -m pytest   # 55 tests
```

## Notes

- Design references live in `Calforads-Homepage.pdf` and `Calforads-Pages-Design.pdf`.
- `ref/` (rendered reference screenshots) is intentionally git-ignored.
