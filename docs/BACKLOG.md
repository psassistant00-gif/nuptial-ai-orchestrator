# Nuptial AI: Execution Backlog

Canonical code: GitHub `consolidation-sprint-1` + branch `claude/guest-experience-module` (see `docs/` handover set). Updated 2026-11-25.
Definition of done (MVP): a real planner and couple can securely log in, create a wedding, manage its essential workflows, save their data and return to continue.
Status values are verified facts only: **Done** = code + passing tests; **Built, untested live** = code exists, not run against real Supabase/WhatsApp/Anthropic; **Open**.

## Done (tests: 112 passing, tsc clean)
- Planner login, wedding/guest/event/task/vendor/budget/payment CRUD, activity log (pre-existing)
- Guest Experience backend: personal links, RSVP, travel, announcements, posts, photos, games, concierge, requests, RSVP AI (proposal-only)
- **Couple portal backend (new, flag `ENABLE_COUPLE_PORTAL`)**: couple login limited to planner-created, email-verified, wedding-linked profiles; DB-derived wedding scope; hard fence to `/api/couple/*`; overview (itinerary, RSVP, payments, planning, vendors); guest list add/edit/remove with audit log; no internal data leakage (tested)

## P0: required for the definition of done
| # | Item | Status |
|---|---|---|
| 1 | Planner "Invite couple" action: create client profile + generate Supabase sign-in link to send over WhatsApp (no SMTP dependency) | **Done (backend, tested; UI button open)** |
| 2 | Couple login screen + couple dashboard UI (`/couple`): overview, itinerary, guests, payments | Open |
| 3 | Planner Guest Experience page (`/workspace/guest-experience`): links, travel board, announcements, moderation, RSVP AI inbox | Open |
| 4 | Guest PWA (`/g/:token`): Home, Journey, Moments, Play, Profile | Open |
| 5 | Planner "create wedding" flow end-to-end in UI with persistence check against real Postgres | Open (code exists; not verified in browser) |
| 6 | Staging deploy: Railway + Supabase, apply migration 0006, set env vars | Blocked: needs founder access/approval |
| 7 | Supabase Storage bucket for photos, live upload test | Blocked: needs bucket + keys |
| 8 | Phone-width Playwright run: planner creates wedding → invites couple → couple logs in, adds guests → guest opens link, RSVPs | Open |

## P1
- Second partner and family members as separate logins (needs `wedding_members` table; today one client login per wedding)
- Budget view for couples: category-level estimated vs paid (**decision**: vendor costs may reveal margin; currently payments schedule only)
- Room allocation endpoint + screen; Hospitality role
- Itinerary editing by planner with couple approval; couple comments/approvals
- Concierge with LLM via Hermes bridge (deterministic today)
- WhatsApp sending (blocked on Meta template approval and your approval)
- Game edit/delete; RLS deny-all on `pspl_*`/`pspl_ge_*`; data retention + privacy notice

## Security findings to fix
- Existing: role is read from `user_metadata.role` (user-editable) for allow-listed staff; switch to `app_metadata` only (can lock out users whose role is set in metadata: needs a check first)
- `/api/agents/*` now behind `requireAuth` (verified); other routes with auth-only checks are fenced from couples in `requireAuth`
- `.gitignore` lacks `storage/guest-photos/`; GE env vars missing from `.env.example` and `server/env.ts`

## Housekeeping
- Mac clone `~/nuptial-ai-orchestrator` is stale and has uncommitted RSVP audit files in `pspl-wedding-os/` (11 files): copy or commit them deliberately
- Nov-15 Codex-imported transcripts describe uncommitted deploy/login edits that exist nowhere in git: re-derive only if still needed
- Old Desktop copies `AI-ORCESTRATOR` (v1) and `AI-ORCESTRATOR-2` (v2) are ancestors of the canonical branch: archive, do not develop
- Unmerged: `conflict_170626_1550` (Emergent), `claude/brave-pascal-kaa0s5` (VOW RSVP rename): decide archive/delete
- Python `pspl-wedding-os/` RSVP app superseded by TypeScript port: mark deprecated after approval

## Approvals needed from founder (consequential)
1. Enable couple login (changes the "internal only" rule)
2. Staging/production deployment and any hosting spend
3. Whether couples see vendor-cost budget items
4. Guest self-RSVP applies immediately vs staged for planner approval
5. Pricing and pilot terms (see commercial pack when drafted)
