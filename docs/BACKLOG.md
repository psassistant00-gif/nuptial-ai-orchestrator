# Nuptial AI: Execution Backlog

Canonical code: GitHub `consolidation-sprint-1` + branch `claude/guest-experience-module`. Updated 2026-11-25. Evidence for every "Done" line is in `docs/EXECUTION_LOG.md`.
Definition of done (MVP): a real planner and couple can securely log in, create a wedding, manage its essential workflows, save their data and return to continue.
Status values: **Done** = code + passing test/E2E run. **Built, untested live** = exists, not run against real Supabase / WhatsApp / Anthropic. **Open**. **Blocked** = needs the founder.

## FEATURE FREEZE (founder, 2026-11-25): no games UI, photo gallery UI or RSVP AI inbox UI until the founder has tested the product. Work only on security, staging, the demo wedding and handoff.

## Done (116 unit/API tests, tsc clean; browser E2E 27/27 on real Postgres was run BEFORE the dependency upgrade and RSVP-history UI and has not been re-run)
- Planner login, wedding/guest/event/task/vendor/budget/payment CRUD, activity log (pre-existing; create wedding, events and payment schedule re-verified in E2E)
- Couple portal: backend + UI (`/couple`): invite link, single-use sign-in, overview, itinerary, guests add/edit/remove, payments, DB-derived scope, hard fence, no internal-data leakage
- Planner page `/workspace/guest-experience`: create couple sign-in link, personal guest links (single + bulk), live reply table, revoke, announcements
- Guest app `/g/:token` (mobile-first): home, journey, RSVP + travel, updates, concierge + hand-off
- Migrations 0007 (missing tables), 0008 (missing guest columns), 0009 (RLS deny-all), verified on Postgres 16; DB shape equals code schema
- Env registration, `.gitignore`, `npm run e2e:stack` / `e2e:journey`

## P0 before the first real wedding
| # | Item | Status |
|---|---|---|
| 1 | Run journey on a **real non-production Supabase** project and fix contract differences (hashed_token/verifyOtp, OTP expiry, sign-up off) | **Blocked**: needs Supabase access + approval |
| 2 | Staging deploy (Railway + Supabase), apply 0001-0009, set env, run `docs/PILOT_DEPLOYMENT.md` section A | **Blocked**: approval for spend/access |
| 3 | Supabase Storage bucket + live photo upload test | **Blocked**: needs bucket + keys |
| 4 | Production-mode (NODE_ENV=production) browser run of the journey (CSP/HSTS) | Open: blocked in this session by a tool hook; command in EXECUTION_LOG |
| 5 | Dependency advisories | **Mostly done** 27 to 2 HIGH (zod, zod-validation-error): zod 4 migration needed before production; E2E re-run after upgrade pending (hook-blocked) |
| 6 | Guest data retention (90 days proposed, `docs/DATA_RETENTION_PROPOSAL.md`) + privacy notice | Open: counsel; deletion job not built |
| 7 | **FROZEN** Guest app: photos/moments, games, leaderboard screens (API exists, UI not built); service worker / offline (icons now exist, `client/public/guest-icon-*.png`) | Open |
| 8 | **FROZEN** Planner RSVP AI inbox screen | Frozen |
| 9 | Planner UI check for events and payment schedule (E2E used the staff API, not the screens) | Open |
| 10 | Staff role from `app_metadata` only (not editable `user_metadata`) | Open: check first that no staff would be locked out |
| 11 | Restrict/log `PATCH /api/weddings/:id {clientId}` (older "Add Client" path) | Open |

## P1
- Second partner / family logins (`wedding_members` table; today one client login per wedding)
- Couple budget view (decision on vendor-cost visibility); itinerary editing with couple approval; comments
- Room allocation screen + Hospitality role; per-wedding data export; delete-after-event job
- Concierge with an LLM via the Hermes bridge (deterministic today); WhatsApp sending (needs Meta template approval + your approval)
- Wrap legacy async routes in an error handler (today a global logger prevents crashes but the request hangs until timeout)
- Reduce the 2.1 MB main bundle (guest pages load it); multi-tenant separation if selling to other planners

## Housekeeping
- Mac clone `~/nuptial-ai-orchestrator` is stale and has uncommitted RSVP audit files in `pspl-wedding-os/` (11 files): copy or commit deliberately
- Nov-15 Codex-imported transcripts describe uncommitted deploy/login edits that exist nowhere in git: re-derive only if still needed
- Old Desktop copies `AI-ORCESTRATOR` (v1) and `AI-ORCESTRATOR-2` (v2) are ancestors of the canonical branch: archive, do not develop
- Unmerged: `conflict_170626_1550` (Emergent), `claude/brave-pascal-kaa0s5` (VOW RSVP rename): archive/delete decision
- Python `pspl-wedding-os/` RSVP app superseded by the TypeScript port: mark deprecated after approval

## Founder decisions recorded 2026-11-25
Couple login: approved for staging. Guest RSVP: immediate with planner override and history (built). Couples see approved budget and payment schedule only (built). Retention: 90 days proposed, legal review. Synthetic data only. Three PSPL pilot weddings after founder acceptance. Supabase free staging approved in principle; no spend without confirmation. Production deployment: hold.

## Founder approvals still needed (consequential)
1. Enable couple login (changes the "internal only" rule in CLAUDE.md)
2. Staging then production deployment, and any hosting spend
3. Whether couples see vendor-cost budget items
4. Guest self-RSVP applies immediately vs staged for planner approval
5. Retention period + privacy notice
6. Pilot option, which 3 weddings, pricing (`docs/COMMERCIAL_PILOT.md`)

## For the next agent (Hermes, Codex, other)
Start: `docs/EXECUTION_LOG.md` (what is proven), `docs/SECURITY_REVIEW.md` (open findings), `docs/PILOT_DEPLOYMENT.md` (next actions). Reproduce the proof: start a local Postgres 16, create database `nuptial_test`, apply `migrations/0001`…`0009` with `psql`, then `npm run e2e:stack` (fake Supabase + app) and in another shell `npm run e2e:journey`. Never run `db:push` on a migrated database. Do not deploy, run migrations on real databases, or send real messages without founder approval.
