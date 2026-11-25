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
- Retention: none implemented. Before a real wedding, decide: delete guest personal data N days after the event. **Open.**
- Privacy notice for guests and couples: **Open** (draft needed; legal review by PSPL counsel).
- RSVP AI: proposal-only; a planner approves before any record changes. Live Anthropic calls **not verified**; deterministic fallback tested.

## Other findings
| # | Finding | Status |
|---|---|---|
| 1 | Express 4 async handlers can reject unhandled and previously crashed the process | Mitigated (global logger); real fix is an async error wrapper on legacy routes. **Open** |
| 2 | Global limiter is per IP (1000 per 15 min); a venue Wi-Fi shares one IP. Guest routes are exempt and use per-token limits; couples and planners are not | Accepted for pilot size |
| 3 | A planner can re-point `PATCH /api/weddings/:id {clientId}` and thereby grant a client login to any wedding they can access (staff-only; audit log applies to the invite flow, not this older PATCH) | **Open**: restrict or log |
| 4 | Guest self-RSVP updates the guest record immediately (no planner approval) | **Founder decision** |
| 5 | Couples can edit guest reply status and delete guests (audit-logged as `couple.guest.*`) | By design; confirm with founder |
| 6 | `npm audit --omit=dev` (run 2026-11-25): **27 vulnerabilities, 5 critical, 11 high, 10 moderate, 1 low** in production dependencies. Critical: `form-data`, `html2pdf.js`, `jspdf`, `proxy-addr` (IP spoofing; relevant to the rate limiter behind a proxy), `request`. High includes `axios`, `body-parser`, `drizzle-orm` (SQL identifier escaping), `nodemailer`. Fixes are available but **not applied**: a blind upgrade can break the legacy app, so do it on a branch with the test suite and the E2E journey as the gate | **Open: schedule before any real data** |
