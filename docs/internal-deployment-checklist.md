# Internal Deployment Checklist

Use this checklist for PSPL internal testing only.

## Stable Run Path

Preferred temporary local/prod-like path:

```bash
npm run build
HOST=127.0.0.1 PORT=5051 npm run start
```

`npm run dev` can be used for development, but if Vite startup is slow or flaky on the host Mac, use the build/start path above for operational testing.

## Local Runtime Stall Troubleshooting

Observed local stall points on the host Mac:

- `npm run check` / `tsc` became idle while reading Drizzle dependency type files under `node_modules/drizzle-orm`.
- `npm run build` / `vite build` became idle during frontend transform while reading `node_modules/sucrase`.
- Server-only `esbuild server/index.ts ...` completed successfully, so the stall is not in server bundling.

Likely local cause: generated `node_modules` dependency files retain macOS provenance extended attributes and the local runtime becomes extremely slow or idle while scanning them.

Suggested recovery path before internal testing:

```bash
xattr -cr node_modules
npm run build
PORT=5051 npm run start
```

If `xattr -cr node_modules` does not clear the stall, reinstall dependencies from a clean terminal session before testing:

```bash
npm install
npm run build
HOST=127.0.0.1 PORT=5051 npm run start
```

Do not change app architecture to work around this local machine issue.

## Required Environment Variables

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

## Supabase Users And Roles

Only these internal MVP roles should be used for app login:

| Role | Access |
| --- | --- |
| `admin` | Full internal access, profit fields, P&L/admin screens |
| `partner` | Internal workspace and operational screens |
| `wedding_planner_executive` | Operational workspace, leads, tasks, guests, vendors |

Client and vendor login remain frozen for MVP v1. Client/vendor records remain operational data only.

Before live team usage:

- Confirm each approved email exists in Supabase Auth.
- Confirm each approved email has a matching `pspl_users` profile.
- Confirm Pankhury and Harsh resolve to `admin`.
- Change all temporary passwords after first live login.

## Route Verification

Verify these routes after login and after browser refresh:

```text
/workspace
/leads
/tasks
/vendors
/guests
/admin
/dashboard
/api/health
```

Use `docs/MANUAL_BROWSER_TEST.md` for the browser pass/fail table.

For admin users, also verify:

```text
/admin-pl
/api/leads
/api/pnl-entries
/api/analytics/revenue-forecast
```

## Role Access Matrix

| Route / Data | Admin | Partner | Wedding Planner Executive |
| --- | --- | --- | --- |
| `/workspace` | Yes | Yes | Yes |
| `/leads` | Yes | Yes | Yes |
| `/tasks` | Yes | Yes | Yes |
| `/vendors` | Yes | Yes | Yes |
| `/guests` | Yes | Yes | Yes |
| `/admin` | Yes | No | No |
| `/admin-pl` | Yes | No | No |
| Lead profit fields | Yes | No | No |

## Real Workflow Verification

Confirm:

- Login redirects to `/workspace`.
- Refresh keeps the session.
- Leads can be edited with multiple fields changed at once.
- Lead changes persist after refresh.
- Next actions create or update tasks.
- Tasks can be edited and completed.
- Vendors and guests persist after refresh.
- Dashboard and Priority View show only real tasks, follow-ups, and lead gaps.
- Daily Digest does not show a clear state while pending records exist.

## Rollback Notes

- Stop the app first.
- Restore from Supabase backup if data rollback is needed.
- Do not run destructive resets against shared Supabase.
- Do not drop non-PSPL tables.
- PSPL-owned tables use the `pspl_*` prefix.
