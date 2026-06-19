# Deployment Fix Report

## Changes Made

### 1. Removed `SESSION_SECRET` from required production env (`server/env.ts`)
**Problem:** `SESSION_SECRET` was listed as a required production environment variable but is never imported or used anywhere in the server codebase. Auth was migrated to Supabase — session-based auth is gone — but the env guard was not cleaned up. The server would throw a startup error in production any time `SESSION_SECRET` was absent, even though it was completely unused.

**Fix:** Removed `"SESSION_SECRET"` from the `requiredProductionEnv` array.

---

### 2. Added `/api/health` endpoint (`server/routes/index.ts`)
**Problem:** `railway.json` declares `"healthcheckPath": "/api/health"` but no such route was registered anywhere in the codebase. Railway's health checker hits this path after deploy and marks the service as unhealthy if it returns non-200. This causes Railway to loop-restart or reject the deployment.

**Fix:** Added `GET /api/health` as the very first route in `registerRoutes()`, returning HTTP 200 `{ "status": "ok" }`. Placed before all other route registrations so it is always reachable even if other middleware is misbehaving.

---

### 3. Hardened esbuild output path (`package.json`)
**Problem:** The build command used `--outdir=dist`, which derives the output filename from the input (`server/index.ts → dist/index.js`). This is correct by convention but fragile — any rename or restructure of the entry file would silently break `npm run start` which hard-codes `node dist/index.js`.

**Fix:** Changed `--outdir=dist` to `--outfile=dist/index.js`, making the contract explicit and immune to renames.

---

## Files Modified

| File | Change |
|---|---|
| `server/env.ts` | Removed `SESSION_SECRET` from `requiredProductionEnv` |
| `server/routes/index.ts` | Added `GET /api/health` route |
| `package.json` | Changed esbuild `--outdir=dist` → `--outfile=dist/index.js` |

---

## Static Asset Path — No Change Required

The original research flagged `server/vite.ts:71` as broken:
```ts
const distPath = path.resolve(import.meta.dirname, "public");
```

This is **correct** in production. When esbuild bundles `server/index.ts` into `dist/index.js`, `import.meta.dirname` at Node.js runtime resolves to the directory of the executing file — `dist/`. So `path.resolve(dist/, "public")` = `dist/public/`, which is exactly where Vite outputs the frontend bundle (`vite.config.ts` line 29: `outDir: path.resolve(import.meta.dirname, "dist/public")`). No change needed.

---

## Remaining Risks

### Critical (must fix before deploy)
- **No `.env` file** — You must create it from `.env.example` with real credentials before running locally or deploying.
- **Database migrations not automated** — `drizzle-kit push` is a manual step. If the DB schema is out of sync with the code, every affected API call will 500. Run migrations manually after deploy.

### High
- **`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are build-time, not runtime** — These values are baked into the React bundle by Vite during `npm run build`. If they are not present in the environment at build time, the frontend auth will silently initialize with placeholder values (`https://example.supabase.co`) and every login will fail. They must be set as Railway **build-time** env vars, not just service vars.

### Medium
- **No `engines` field in `package.json`** — `import.meta.dirname` requires Node.js ≥ 21.2.0. Railway may use Node 18/20 LTS by default. Add `"engines": { "node": ">=21.2.0" }` to `package.json` or set `NIXPACKS_NODE_VERSION=21` in Railway to be safe.

---

## Railway Environment Variables Required

Set the following in Railway → Service → Variables:

### Required at Build Time AND Runtime
```
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```
> These must be available during `npm run build` so Vite can bake them into the JS bundle.

### Required at Runtime Only
```
DATABASE_URL=postgresql://...
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
ALLOWED_EMAILS=email1@example.com,email2@example.com
ADMIN_EMAILS=admin@example.com
NODE_ENV=production
PORT=<Railway assigns this automatically>
```

### Optional Integrations
```
TELEGRAM_BOT_TOKEN_CEO=
TELEGRAM_BOT_TOKEN_TEAM=
TELEGRAM_BOT_TOKEN_CLIENT=
WHATSAPP_API_KEY=
WHATSAPP_PHONE_NUMBER_ID=
GOOGLE_SERVICE_ACCOUNT_KEY=
GOOGLE_SERVICE_ACCOUNT_JSON_BASE64=
```

---

## Exact Deployment Steps

1. **Set all required env vars in Railway** (see above) — ensure VITE_ vars are present at build time
2. **Push this branch** to trigger a Railway deploy
3. **Monitor build logs** — `vite build` then `esbuild` should both succeed
4. **After first deploy, run migrations:**
   ```bash
   # From Railway service shell or a one-off job:
   npm run db:push
   ```
5. **Verify health check** — `GET /api/health` must return `{"status":"ok"}` with HTTP 200
6. **Verify auth** — open the app in a browser and confirm Supabase login works
7. **Check admin panel** — confirm data loads from the database

---

## Build Validation

```bash
# Install deps
npm ci

# Type-check
npm run check

# Full production build
npm run build

# Verify outputs exist
ls dist/index.js        # server bundle
ls dist/public/index.html  # frontend bundle

# Local smoke test
NODE_ENV=production node dist/index.js
curl http://localhost:5000/api/health
```
