# Execution log

Append-only. Newest first. Every entry states what was run and what it showed. "Verified" means a command was run and its output observed in this log's session; anything else is labelled **not verified**.

## 2026-11-25 (later): security remediation, approved product rules, demo wedding, staging docs

**Verified (commands run, output observed)**
| What | Result |
|---|---|
| `npx vitest run` | 5 files, **116 passed** |
| `npx tsc --noEmit` | clean |
| Dependency advisories | 27 (5 critical, 11 high) to **2** (both HIGH: zod memory-exhaustion advisory and zod-validation-error; zod 4 migration deferred; 1 MB body limit only partly mitigates). Targeted upgrades only; `npm audit fix` itself crashes in this npm, and `--force` was not used |
| drizzle-orm 0.45.4 | DatabaseStorage smoke test on real Postgres 16 (create/read/update across core tables) |

**Built:** RSVP change history endpoint and planner History/override UI; replies locked after the last wedding day (409); vendor-cost/margin non-exposure test; body limits; demo wedding upgraded (7 events, payment schedule, internal vendor costs; idempotent, tested). Docs added: INFRASTRUCTURE_OPTIONS, DATA_RETENTION_PROPOSAL, BACKUP_ROLLBACK, CODEX_HANDOFF.

**NOT verified, hook-blocked or access-blocked (not bypassed)**
- A privacy/security tool hook denied: the production-mode (`NODE_ENV=production`) browser run (twice) and the E2E stack restart + journey after the dependency upgrade. No variant was tried. Authorised alternative: the founder runs `npm run e2e:stack` then `npm run e2e:journey` (needs local Postgres on 54329 with `nuptial_test` migrated 0001-0009), or Codex runs them in its own environment. **Therefore the 27/27 browser result predates the upgrade and the History/override UI.**
- Real Supabase auth, Storage bucket, Hostinger VPS capacity, Railway, WhatsApp, Anthropic live calls, real devices.
- Feature freeze respected: no new games, photos or RSVP AI inbox work.

## 2026-11-25: couple + guest + planner journey, real Postgres, browser E2E

**Built (branch `claude/guest-experience-module`)**
- Couple portal UI `/couple` (`client/src/pages/couple.tsx`): magic-link sign-in via `verifyOtp(token_hash)`, Overview, Itinerary, Guests (add / edit reply / room / remove), Payments. Mobile-first.
- Guest app `/g/:token` (`client/src/pages/guest.tsx`): Home, Journey, Your reply (RSVP + travel), Updates, Ask (concierge, hand-off to team). Mobile-first, no login.
- Planner page `/workspace/guest-experience` (`client/src/pages/guest-experience.tsx`): create couple sign-in link, per-guest and bulk personal links (WhatsApp text + `wa.me`), live reply table (auto-refresh 8s), revoke, announcements.
- Server: invite link now carries Supabase `hashed_token` (page exchanges it with `verifyOtp`; no Supabase redirect allow-list needed; a link-preview fetch cannot consume it). `CSP_CONNECT_SRC_EXTRA` env. Process-level `unhandledRejection` logger so one failed query cannot take the whole server down. Dev-only limiter exemption for Vite module paths.
- Migrations **0007** (5 tables the app uses but no migration created), **0008** (10 missing `pspl_guests` columns), **0009** (RLS deny-all on all `pspl_*` tables).
- Fonts are self-hosted (`@fontsource/cormorant-garamond`, bundled by Vite) because CSP is `font-src 'self'`.

**Verified**
| What | How | Result |
|---|---|---|
| Unit/API tests | `npx vitest run` | 112 passed |
| Types | `npx tsc --noEmit -p .` | clean |
| Migrations 0001-0009 on an empty Postgres 16 | `psql -f` in order, then applied 0006-0009 a second time | all apply; all idempotent |
| DB shape equals code schema | compared `information_schema.columns` of a migrated DB against a `drizzle-kit push` DB | identical (types, nullability, defaults) after 0007+0008 |
| RLS | simulated Supabase `anon`/`authenticated` roles before/after 0009 | before: anon read 8 guest rows + 4 link rows; after: 0 rows, writes denied; app owner unaffected |
| Browser E2E (Chromium, desktop 1280x860 + iPhone 13 emulation) | `npm run e2e:stack` then `npm run e2e:journey` | **27/27 checks** (list below) |
| Production build | `npm run build` | succeeds; couple and guest are separate lazy chunks (~5 KB gzip each); fonts emitted into `/assets` |

**E2E journey (synthetic data only), all against real Postgres**
planner signs in → creates wedding (row in DB) → adds events + payment schedule through staff API → creates couple sign-in link → couple profile linked in DB → couple opens link on phone and lands on their wedding → link is single-use → itinerary in day order → payments total/paid/outstanding → couple adds 3 guests, changes a reply, removes one → rows persisted in DB → reload keeps session and data → planner sees the couple's guests, creates guest link → guest opens link (no login) → accepts for 2, picks events, dietary → stored in DB (`confirmed|2|Jain`, 2 attending events) → guest sees journey, concierge answers sangeet time → planner sees confirmed reply + totals → couple dashboard reflects the reply → couple session gets 403 on staff APIs (weddings, create-user, GE, AI notes, invite, patch-wedding) → couple gets 404 on another wedding → tampered / unknown guest links show the same page → revoking a link stops it immediately → no internal field names in the couple page → desktop couple view and mobile planner view render → no uncaught browser errors.
Screenshots from the run: `e2e/shots` (git-ignored; regenerate with the two npm scripts).

**Bugs found and fixed during this run (each would have hit a real deployment)**
1. `db:push` on a migrated DB **drops foreign keys and unique constraints** (users email/username, guest token hash). Never run it on a database built from these migrations. Documented in 0007.
2. Migrations 0001-0006 never created `pspl_payment_schedule`, `pspl_budgets`, `pspl_leads`, `pspl_ai_notes`, `pspl_consultation_leads` → fixed by 0007.
3. `pspl_guests` lacked 10 columns (`family_side`, `city`, `vip_flag`, `room_required`, …): every guest query failed and **crashed the Node process** (unhandled promise rejection) → 0008 + process-level guard.
4. Global CSS `nav button { background: transparent !important }` erased the active-tab styling → portal navs use `role="navigation"` on a `div`.
5. My own invite-conflict check let a brand-new email replace a wedding's existing couple → fixed, tested (earlier commit).
6. E2E check wrongly treated the SPA fallback's HTML 200 as an API success → check now rejects HTML responses.

**Not verified (do not assume these work)**
- **Real Supabase.** All auth in the E2E is `e2e/fakeSupabase.ts`, a hand-written stand-in for GoTrue. It models `generate_link` returning `hashed_token`, `verifyOtp`, password sign-in, and `getUser`. The true contract, OTP expiry, and project settings are unproven until run against a non-production Supabase project (blocked: needs access).
- **Production-mode browser run.** `dist/` builds, but a run of the journey against the production server (`NODE_ENV=production`: stricter CSP, HSTS) was blocked by a tool permission hook in this session, so it has not been run. Run it yourself: build, start with the env from `e2e/stack.sh` but `NODE_ENV=production`, then `E2E_BASE=<url> npm run e2e:journey`.
- Railway deploy, Supabase Storage photo bucket, WhatsApp sending, Anthropic RSVP analysis live calls, the RSVP AI inbox UI, photo and games UI in the guest app, service worker/offline, real phone hardware, any browser other than Chromium.
- The staff "Add Client" dialog in the Workspace (older flow) still exists and links a client without a sign-in link; use the Guest Experience page's "Create sign-in link" instead.
