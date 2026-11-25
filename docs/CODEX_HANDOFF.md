# Handoff for independent security and engineering review (Codex or any reviewer)

Repo `github.com/psassistant00-gif/nuptial-ai-orchestrator`, branch `claude/guest-experience-module`. Reported results below come from the author (Claude), **not an independent audit**. Please re-run, do not trust.

## Reproduce
1. `npm ci`; Postgres 16; create DB `nuptial_test`; `psql -f migrations/000N_*.sql` for 0001..0009 in order (twice for 0006-0009 to prove idempotency).
2. `npx tsc --noEmit` and `npx vitest run` (author: clean, 116 passed).
3. `npm run e2e:stack` (fake GoTrue on 54399 + app on 5051) and `npm run e2e:journey` (author: 27/27 before the dependency upgrade; **not re-run since**).
4. `npm audit --omit=dev` (author: 2 remaining, both high, zod family).
Read first: EXECUTION_LOG.md, SECURITY_REVIEW.md, BACKLOG.md, PILOT_DEPLOYMENT.md, INFRASTRUCTURE_OPTIONS.md, DATA_RETENTION_PROPOSAL.md, BACKUP_ROLLBACK.md.

## Please attack these first
1. `server/routes/index.ts` and `server/middleware` auth: `admitClient` fence in `requireAuth`; can a couple session reach any non-`/api/couple/*` route? Can a staff-allow-listed email be spoofed via unverified email or `user_metadata`?
2. `server/couple/*`: scope from `wedding.clientId`; IDOR on guestId/weddingId; DTO leakage (vendors, budget items, margin, notes, VIP, special handling).
3. `server/couple/invite.ts`: link generation, swap protection, single-use semantics against real Supabase.
4. `server/guestExperience/tokens.ts`, `routes.ts`: token hashing, expiry, revocation, uniform 404, rate limits, log redaction, HMAC photo URLs, upload validation (10 MB route), RSVP lock and override.
5. Migrations 0006-0009: RLS deny-all vs Supabase anon key; `pspl_ge_*` tables have no FKs to core tables; 0007/0008 correctness against `shared/schema.ts`.
6. Session handling in `client/src/lib` supabase client (pkce, `detectSessionInUrl:false`), token stripped from URL, referrer policy, CSP (`server/index.ts`, helmet).
7. Secrets: `.env.example`, `.gitignore`, logs; `GE_SIGNING_SECRET` strength enforcement.

## Known gaps (author's list)
Staff role from editable `user_metadata`; `PATCH /api/weddings/:id {clientId}` unrestricted for staff; async legacy route errors hang until timeout; one client login per wedding; 2.1 MB bundle; zod 4 migration; no automated retention/deletion; no per-wedding export; no real-Supabase run; no production-mode browser run; Storage adapter untested live; **feature freeze in force**.

## Rules for any agent
No production deploy, no production DB changes, no migrations on real databases without founder approval, never `db:push`, synthetic data only, no real messages, no spend, do not bypass hooks or safeguards; record blockers in EXECUTION_LOG.md.
