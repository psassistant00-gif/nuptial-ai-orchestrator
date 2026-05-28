# PSPL Orchestrator

Internal wedding operations platform for PSPL. The current production path is the CORE one-wedding workspace: weddings, guests, tasks, vendors, activity logs, analytics, and operational CRUD.

## Local Setup

1. Copy `.env.example` to `.env`.
2. Fill in Supabase/Postgres values only in `.env`. Do not commit secrets.
3. Run the app on the configured port:

```bash
npm run dev
```

The default local port is `5051`.

Local access note: `http://127.0.0.1:5051` works only on the host Mac running the dev server. PSPL team testing from other machines needs a VPS deployment or a dev server bound to the LAN host/IP.

## Required Environment Variables

`DATABASE_URL` is required for real database storage and migrations.

Supabase auth requires:

```bash
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Feature flags default to production-safe values:

```bash
VITE_ENABLE_LABS=false
VITE_ENABLE_LEGACY=false
VITE_ENABLE_SECURITY_WATERMARK=false
ENABLE_LABS=false
LOCAL_PREVIEW_AUTH=false
```

## Database Migration Path

The schema is defined in `shared/schema.ts`. The checked-in SQL migration for Sprint 3 is:

```bash
migrations/0001_add_activity_logs.sql
```

Safe Supabase/Postgres path:

1. Confirm `.env` contains the Supabase Postgres `DATABASE_URL`.
2. Run:

```bash
DATABASE_URL="postgresql://..." npm run db:push
```

3. Confirm the `activity_logs` table exists with indexes for `wedding_id`, `entity_type/entity_id`, `created_at`, and `wedding_id/created_at`.

For manual Supabase SQL Editor application, paste only the SQL from `migrations/0001_add_activity_logs.sql`.

## Verification

```bash
npm run check
npm run build
```

Smoke endpoints:

```bash
GET /api/health
GET /api/weddings
POST /api/weddings
POST /api/weddings/:weddingId/guests
POST /api/weddings/:weddingId/tasks
POST /api/weddings/:weddingId/vendors
GET /api/weddings/:weddingId/activity
```

## Private Deployment

Production environment variables:

```bash
NODE_ENV=production
PORT=5051
DATABASE_URL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_PUBLIC_SITE_URL=
ALLOWED_EMAILS=
ADMIN_EMAILS=
VITE_ENABLE_LABS=false
VITE_ENABLE_LEGACY=false
VITE_ENABLE_SECURITY_WATERMARK=false
ENABLE_LABS=false
LOCAL_PREVIEW_AUTH=false
```

Supabase Auth role metadata is documented in `docs/supabase-auth-roles.md`. Internal demo user references are in `docs/internal-users.demo.json`.

Build command:

```bash
npm run build
```

Start command:

```bash
npm run start
```

For internal operational testing, prefer the production-like local path when `npm run dev` is slow or flaky on the host Mac:

```bash
npm run build
HOST=127.0.0.1 PORT=5051 npm run start
```

The internal deployment and route verification checklist is maintained at `docs/internal-deployment-checklist.md`.

Before recording a demo, use a real Supabase/Postgres database:

```bash
DATABASE_URL="postgresql://..." npm run db:push
DATABASE_URL="postgresql://..." npm run seed:demo
```

The demo seed creates `Mihika & Pancham Engagement` at `Manesar Farm` with guests, tasks, vendors, and activity logs. The seed refuses to run without `DATABASE_URL`, so it cannot accidentally create a fake in-memory demo.

Private deployment checklist:

1. Set all production environment variables in the host.
2. Run `npm run build`.
3. Apply database schema using `npm run db:push` against the production/staging database.
4. Run `npm run seed:demo` only for the private demo environment.
5. Start with `npm run start`.
6. Open `/workspace`, refresh the browser, and confirm the wedding data persists before recording.

Rollback safety notes:

- Never run `drizzle-kit push --force` against the shared Supabase database.
- Never reset the database.
- Never rename or drop non-PSPL tables.
- PSPL Orchestrator owns only `pspl_*` tables.
- If rollback is needed, stop the app first and restore from Supabase backup or remove only newly-added `pspl_*` demo rows/tables after confirming no production PSPL users depend on them.
