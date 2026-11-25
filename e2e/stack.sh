#!/usr/bin/env bash
# Starts the TEST stack: fake Supabase Auth (TEST ONLY) + the app against a local throwaway Postgres.
# Prereq: Postgres on :54329 with database nuptial_test migrated by migrations/0001..0007 (see docs/EXECUTION_LOG.md).
set -euo pipefail
cd "$(dirname "$0")/.."
export NODE_ENV=development PORT=5051
export DATABASE_URL="${E2E_DATABASE_URL:-postgres://postgres@127.0.0.1:54329/nuptial_test}"
export SUPABASE_URL=http://127.0.0.1:54399 SUPABASE_SERVICE_ROLE_KEY=fake-service-role-key
export VITE_SUPABASE_URL=http://127.0.0.1:54399 VITE_SUPABASE_ANON_KEY=fake-anon-key
export CSP_CONNECT_SRC_EXTRA=http://127.0.0.1:54399
export ALLOWED_EMAILS=planner@pspl.test ADMIN_EMAILS=planner@pspl.test
export ENABLE_GUEST_EXPERIENCE=true ENABLE_COUPLE_PORTAL=true VITE_ENABLE_GUEST_EXPERIENCE=true VITE_ENABLE_COUPLE_PORTAL=true
export PUBLIC_BASE_URL=http://127.0.0.1:5051 GE_SIGNING_SECRET=e2e-only-signing-secret
unset LOCAL_PREVIEW_AUTH VITE_LOCAL_PREVIEW_AUTH
npx tsx e2e/fakeSupabase.ts &
FAKE=$!
trap 'kill $FAKE 2>/dev/null' EXIT
npx tsx server/index.ts
