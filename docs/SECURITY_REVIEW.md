# Security and privacy review: couple portal + guest experience

Scope: authentication, tenant isolation, database permissions, guest data privacy. Date 2026-11-25. Status labels: **Verified** (tested here), **By design**, **Open**, **Needs real Supabase**.

## Authentication
| Control | Status |
|---|---|
| Couple login needs: valid Supabase session, **verified email**, a planner-created `client` profile, at least one linked wedding. A stranger with a valid Supabase account is rejected. | Verified (unit + browser) |
| Wedding scope is read from the database (`wedding.clientId`), never from `user_metadata` that a user can edit. Forged `assignedWeddingIds`/`role` in metadata change nothing. | Verified |
| A couple session is fenced to `/api/couple/*` inside `requireAuth`. Staff APIs return 403 (weddings, create-user, GE, AI notes, invite, patch-wedding). | Verified in browser |
| Sign-in link is single-use and leaves the address bar before verification. | Verified (against the fake) |
| Staff roles: still derived from `user_metadata.role` for allow-listed emails (editable by the user, but only allow-listed emails get in). | **Open** (pre-existing; move to `app_metadata`) |
| Supabase real behaviour: OTP expiry (default 1 hour: set to the maximum in Auth settings, or planners must send the link promptly), disable open sign-ups, Site URL. | **Needs real Supabase** |
| Couple login depends on a WhatsApp link: whoever holds the unused link can sign in once. Send it only to the couple. | By design; mitigated by single use |

## Tenant isolation
- Every couple route runs through a `scoped` check that 404s on any wedding that is not the couple's; a guest id from another wedding in the URL is also 404. **Verified.**
- Guest links: a random token (hash stored, raw token shown once), one live link per guest, revocable, expiry, uniform 404 for unknown/expired/revoked/tampered. Revocation takes effect on the next request. **Verified.**
- Planner GE routes use `requirePermission` + `requireWeddingAccess`. Planner access to a wedding follows the existing staff model. **Existing behaviour.**
- DTO allow-lists: couples never receive risk notes, important notes, decision maker, VIP flag, special-handling notes, vendor reliability notes or vendor phones, event notes. **Verified** (API test and page-source check).

## Database permissions
- RLS deny-all on all 38 `pspl_*` tables (migration 0009). **Verified on a local Postgres with simulated `anon`/`authenticated` roles**: anon read 8 guests + 4 link rows before, 0 after; writes denied. **Not yet applied to any real Supabase project.** Apply to staging first.
- The server uses the owner role via `DATABASE_URL`, which bypasses RLS. If that ever becomes a restricted role, grant `BYPASSRLS` or add policies.
- `db:push` is unsafe on a migrated database (drops FKs and unique constraints). Use the SQL migrations only.
- Core tables created by 0001-0005 have foreign keys; the 0006 GE tables intentionally have none to core tables. Orphaned GE rows are possible if a core guest is deleted outside the app; the app handles absent guests.

## Guest data privacy
- Collected from guests: name (planner-entered), phone (planner-entered), RSVP, party size, dietary needs, room preference, travel details, questions to concierge, optional photos and posts. Dietary needs can reveal health or religion: treat as sensitive, keep out of logs and exports shared outside the planning team.
- Links in the URL path: the app sets `Referrer-Policy: no-referrer`, a `no-referrer` meta tag, `Cache-Control: no-store`, and redacts tokens from server logs. A guest who forwards their link shares their access. Revoke from the planner page.
- Photos: signed, expiring URLs; consent and moderation flow; **local-disk storage is not durable on Railway**, so use a private Supabase Storage bucket (`GE_PHOTO_BUCKET`) before real photos. **Bucket adapter untested live.**
- Retention: **proposal drafted** (90 days after the wedding, `docs/DATA_RETENTION_PROPOSAL.md`), subject to legal review; deletion job **not built**. **Open.**
- Privacy notice for guests and couples: **Open** (draft needed; legal review by PSPL counsel).
- RSVP AI: proposal-only; a planner approves before any record changes. Live Anthropic calls **not verified**; deterministic fallback tested.

## Other findings
| # | Finding | Status |
|---|---|---|
| 1 | Express 4 async handlers can reject unhandled and previously crashed the process | Mitigated (global logger); real fix is an async error wrapper on legacy routes. **Open** |
| 2 | Global limiter is per IP (1000 per 15 min); a venue Wi-Fi shares one IP. Guest routes are exempt and use per-token limits; couples and planners are not | Accepted for pilot size |
| 3 | A planner can re-point `PATCH /api/weddings/:id {clientId}` and thereby grant a client login to any wedding they can access (staff-only; audit log applies to the invite flow, not this older PATCH) | **Open**: restrict or log |
| 4 | Guest self-RSVP applies immediately, with before/after change history (planner sees it), planner override on the Guest Experience page, validation, and replies close after the last wedding day (409). Founder-approved 2026-11-25 | Implemented; unit-tested (116 tests); browser run of the new UI pending |
| 5 | Couples can edit guest reply status and delete guests (audit-logged as `couple.guest.*`) | By design; confirm with founder |
| 6a | Couples see approved payment schedule only. Vendors, internal budget items, margin, commissions are not in any couple DTO; asserted by a test that seeds vendor cost/margin and searches every couple response | Verified (unit) |
| 7 | Request body limits: 1 MB JSON/urlencoded globally, 10 MB for guest photo upload; unhandled rejections logged | Verified (unit) |
| 6 | Dependency audit (2026-11-25). Started at **27 vulns (5 critical, 11 high)**. Remediated on a branch, by targeted upgrades (not `npm audit fix --force`): removed unused `nodemailer`, `html2pdf.js`, `node-telegram-bot-api` (and their transitive `request`, `form-data`, `axios`); `jspdf` to ^4.2.1; `drizzle-orm` to ^0.45.4 (SQL identifier escaping, verified with a DatabaseStorage smoke test on real Postgres); `express` to ^4.22.3 (brings fixed `body-parser`, `proxy-addr`); other transitive bumps. **Now 2 remaining, both HIGH (re-run 2026-11-25): `zod` <4.6.6 (GHSA-mrhx-c7xc-m3w5, memory exhaustion validating oversized constrained collections) and `zod-validation-error` which depends on it**; the fix is a zod 4 major migration (breaking), deferred; partly mitigated by the 1 MB JSON body limit (10 MB only on the guest photo route). Re-run `npm audit --omit=dev` to confirm. Browser E2E has **not** been re-run since the upgrade (blocked by a tool hook; see EXECUTION_LOG) | 25 of 27 fixed; **2 high remain, must be fixed or formally accepted before production** |
