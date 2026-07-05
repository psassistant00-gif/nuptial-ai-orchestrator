# PS × PSPL Agentic OS Audit

**Date:** 2026-07-04
**Repository:** `psassistant00-gif/nuptial-ai-orchestrator`
**Method:** Full file-by-file inspection, import/route tracing (not just keyword grep), plus build/typecheck runs. Every claim below is backed by a file path.

---

## 1. Executive Summary

This repository is **one application**: the Nuptial AI Orchestrator — an Express + React (Vite) wedding-operations CRM backed by Supabase/Postgres. It is **not yet a multi-module Agentic OS**. Of the twelve modules you listed, roughly four are real and working, two are partial, one is backend-only and unwired, and five do not exist in this repo at all.

**What is real and usable today** (with a configured Supabase database and env vars):

- **Wedding project management** — weddings, 2-day events, tasks, files, budgets, activity logs. Full UI + API + database.
- **Guest management** — guest CRUD, per-event attendance, RSVP status field. Full UI + API + database. (But there is **no guest-facing RSVP capture** — RSVP status is typed in manually by staff.)
- **Vendor management** — vendor directory, wedding-vendor assignments with contract amounts. Full UI + API + database.
- **Leads / CRM** — leads pipeline with profit fields, lead→wedding conversion, consultation funnel with a public capture form (`/strategy-session`), P&L entries, revenue forecast analytics. Full UI + API + database.

**What is real code but not usable yet:**

- **Ministry of Experts agent layer** (`server/agents/`, `server/skills/`) — genuine Claude SDK code (6 agents, dispatcher, validation gate, 5 skills, 8 API endpoints), merged 1 commit ago. But: **no `ANTHROPIC_API_KEY` is configured anywhere** (not in `.env.example`, not in `server/env.ts`), the `/api/agents/*` routes have **no authentication**, there is **no UI**, no logging, no memory, no approval queue persistence, and the skills expect the caller to hand them data instead of reading the database. It has never been exercised.
- **Telegram bots** (3 bots, ~1,400 lines) — real Telegraf code exists but the webhook router is **mounted nowhere** (`server/routes/labs.ts` is an empty quarantine stub). The Telegram setup UI page is routed to a 404.
- **Google Sheets sync** — real code, mounted at `/api/pspl-sheets/sync`, reachable from the dashboard UI. Needs `GOOGLE_SERVICE_ACCOUNT_KEY` to function.

**What is fake (mock/orphaned):**

- **PR / Media / Social / LinkedIn "engine"** — a single orphaned component (`AdminSubTabs.tsx`) with a hardcoded array of two fake campaigns and canned "AI suggestions". It is imported by **nothing**. There is no LinkedIn, Instagram, or media API code anywhere.
- **Phase 5 dashboard suite, Sol AI dashboard, WhatsApp manager, client portal** — orphaned components/pages, either imported nowhere or routed to `NotFound`. Several call server APIs that don't exist (`/api/sol/*`, `/api/telegram/*`).
- **Security surveillance screen** (`/admin/security`) — a *reachable* admin page whose every API call (`/api/screenshot-logs`, `/api/security-alerts`, `/api/screenshots/capture`) hits **routes that don't exist on the server**. Broken, not mock.

**What is missing entirely from this repo:** Proposal document engine, Book writing / publishing OS, LinkedIn automation, media/PR engine, agent command centre, agent memory, approval queue.

**Hermes exists, but elsewhere:** the Hermes Agent runs on a separate Hostinger VPS (`srv1651316.hstgr.cloud`, Mumbai, 2 Docker containers, running as of this audit). Nothing in this repository connects to it — no API calls, webhooks, or shared config. Integrating Hermes with this system is a bridge to design, not a module to build from scratch.

**Project health:** Build **passes**. Typecheck **fails** (3 errors). No lint config, no tests.

---

## 2. Module Status Table

| Module | Status | Evidence / Files | Real or Mock | Missing Pieces | Next Action |
|---|---|---|---|---|---|
| RSVP / Guest Management | **Partial (staff-side ready)** | `client/src/pages/guest-management.tsx`, `wedding-workspace.tsx`, `server/routes/core.ts:590-659,1247-1295`, `shared/schema.ts` (`pspl_guests`, `pspl_guest_events`) | Real (UI→API→DB) | No guest-facing RSVP form/link, no invitation sending (Telegram templates exist in schema only, bots unmounted) | Build a public RSVP capture page + wire Telegram/WhatsApp sending |
| Nuptial AI Orchestrator (Ministry of Experts) | **Partial (backend-only, unconfigured)** | `server/agents/*` (9 files), `server/skills/*` (5 files), `server/routes/agents.ts` | Real code, never run | `ANTHROPIC_API_KEY` config, auth on routes, UI, DB wiring for skills, run logging, approval persistence, memory | Add API key + `requireAuth`, wire dailyBrief to real DB data, smoke-test |
| Wedding project management | **Ready** | `wedding-workspace.tsx`, `admin.tsx`, `task-management.tsx`, `core.ts:481-937`, tables `pspl_weddings/events/tasks/files/budget_items/activity_logs` | Real | Minor typecheck bug in `budget-tracker.tsx` | Fix 2 `isLoading`→`isPending` errors |
| Vendor management | **Ready** | `vendor-directory.tsx`, `core.ts:731-800,1109-1166`, tables `pspl_vendors`, `pspl_wedding_vendors` | Real | Vendor contracts/documents flow is basic | Use as-is |
| Leads / CRM | **Ready** | `leads.tsx`, `consultation-funnel.tsx`, `strategy-session.tsx` (public form), `core.ts:940-1057`, `consultation.ts`, tables `pspl_leads_pipeline`, `pspl_consultation_leads` | Real | — | Use as-is |
| Proposal engine | **Missing** | Only `proposalSentAt`/`proposal_sent` status fields on leads; `skills/budgetConsultation.ts` can draft text | Field-only | Entire module: proposal generation, templates, send/approval flow, PDF | Design spec first (per CLAUDE.md rule 2) |
| Payment / receivables tracker | **Partial** | `budget-tracker.tsx`, `admin-pl.tsx`, `core.ts:1168-1245` (payments CRUD), `analytics.ts` (revenue forecast, P&L), tables `pspl_payments`, `pspl_budget_items`, `pspl_pnl_entries` | Real | Receivables aging/alerts, invoices, payment links; payments are per-wedding manual entries | Add receivables view over existing data |
| PR / Media engine | **Mock-only + orphaned** | `client/src/components/admin/AdminSubTabs.tsx:53-71` (hardcoded 2 campaigns) — imported by nothing | Mock | Everything: backend, DB, APIs, UI wiring | Treat as not started |
| Social media engine | **Mock-only + orphaned** | Same `AdminSubTabs.tsx`; `phase5/Phase5Dashboard.tsx` (orphan, aspirational text); `skills/luxuryContent.ts` (real caption drafting, backend-only) | Mock UI, real draft skill | Scheduling, publishing, Instagram API, content DB table | Start from `luxuryContent` skill, add content table + approval queue |
| LinkedIn automation / moderation | **Missing** | Only icon imports and mock platform labels in orphaned `AdminSubTabs.tsx`; `LINKEDIN_API_KEY` mentioned in old docs only | Nothing real | Everything | Not started |
| Book writing / publishing engine | **Missing** | Zero code. All "book"/"publish" grep hits are "Call Booked" lead stage and validation-gate keywords | — | Everything | Not started |
| Agent dashboard / command centre | **Missing (misleading name exists)** | `AdminCommandCenter.tsx` at `/admin/security` is a *security surveillance* UI whose APIs don't exist server-side | Broken screen | Agent control UI, approval queue, run logs, module status | Build after agent layer is runnable |
| Voice / Jarvis / Hermes | **External — not integrated** | No Hermes code in this repo (single mention in `CLAUDE.md:5`). Hermes Agent runs *outside* this repo: a Hostinger VPS (`srv1651316.hstgr.cloud`, KVM 2, Mumbai) with 2 Docker containers, confirmed running by the founder | Real, but disconnected | Any bridge between Hermes and this system: no API calls, webhooks, shared DB, or env vars reference the VPS from this codebase | Define the integration contract (Hermes → `/api/agents/dispatch`?) before building |

---

## 3. Existing Routes / Screens

Router: `client/src/App.tsx` (wouter). Navigation: `client/src/components/layout/sidebar.tsx`.

| Route / Screen | Purpose | Connected Module | Real Data or Mock |
|---|---|---|---|
| `/` and `/dashboard` → `dashboard.tsx` | Profit-focused founder dashboard (expected profit, weighted profit, low-margin warnings) + Sheets sync (lazy) | Leads, P&L | **Real** — `/api/leads`, `/api/pnl-entries`, `/api/tasks`, `/api/analytics/revenue-forecast` |
| `/login` → `login.tsx` | Supabase email/password login | Auth | Real (Supabase) — **but links to `/signup` which renders NotFound** |
| `/admin` → `admin.tsx` | Wedding admin panel (events/guests/tasks/vendors per wedding), calendar, budget | Wedding mgmt | Real |
| `/admin-pl` → `admin-pl.tsx` | P&L dashboard, charts, exports | Payments/Finance | Real — `/api/pnl-entries`, `/api/analytics/profit-loss` |
| `/admin/security` → `admin-security.tsx` | Screenshot surveillance command centre | Security | **Broken** — calls `/api/screenshot-logs`, `/api/security-alerts`, `/api/screenshots/capture`; none exist on the server |
| `/leads` → `leads.tsx` | Leads pipeline CRUD + convert to wedding + cold-lead alerts | CRM | Real |
| `/consultation-funnel` → `consultation-funnel.tsx` | Consultation pipeline board | CRM | Real — `/api/consultation/leads` |
| `/strategy-session` → `strategy-session.tsx` | **Public** lead-capture form | CRM | Real — POST `/api/consultation/leads/capture` (unauthenticated by design) |
| `/analytics` → `analytics.tsx` | Guest/task analytics per wedding | Wedding mgmt | Real |
| `/workspace`, `/weddings/:id/workspace` → `wedding-workspace.tsx` | Full wedding workspace (events, guests, attendance, vendors, tasks, activity) | Wedding mgmt | Real |
| `/daily-summary` → `daily-summary.tsx` | Daily digest | CRM/Finance | Real inputs (`/api/leads`, `/api/pnl-entries`, `/api/tasks`) — summary computed **client-side** in `utils/generateDailySummary.ts`, no AI |
| `/guests` → `guest-management.tsx` | Guest CRUD, RSVP status | RSVP/Guests | Real |
| `/vendors` → `vendor-directory.tsx` | Vendor directory + assignments | Vendors | Real |
| `/tasks` → `task-management.tsx` | Task CRUD | Wedding mgmt | Real |
| `/onboarding` → `onboarding.tsx` | Admin onboarding checklist | Admin | Static content |
| `/privacy`, `/terms` | Static policy pages (also duplicated server-side in `server/index.ts:133-204`) | — | Static |
| `/signup` | **Dead** — route renders `NotFound` although `signup.tsx` exists and login links here | Auth | Broken flow |
| `/sol` | **Dead** — renders `NotFound`; `sol-dashboard.tsx` exists (legacy "Sol" assistant), calls nonexistent `/api/sol/*` | Legacy | Dead |
| `/telegram-setup` | **Dead** — renders `NotFound`; sidebar still links to it; page calls nonexistent `/api/telegram/set-webhooks` | Telegram | Dead + broken nav link |
| `/client-portal`, `/role-test` | **Dead** — render `NotFound`; page files exist | Legacy | Dead |

**No route exists for:** agent control, approval queue, agent logs, media/PR, social, LinkedIn, book, voice.

---

## 4. Existing APIs

All in `server/routes/`. Auth = Supabase bearer token + email allow-list (`server/middleware/auth.ts`).

| API Route | Purpose | Connected Module | Status |
|---|---|---|---|
| `GET /api/health`, `GET /api/health/config` | Health + env/DB readiness report | Ops | Working, public |
| `GET /api/access/handshake` | Auth handshake for client | Auth | Working |
| `GET /api/admin/ping`, `GET /api/admin/activity` | Admin check, activity log feed | Admin | Working |
| `POST /api/auth/register`, `POST /api/users` | User registration/creation | Auth | Working |
| `/api/weddings` + `/:id` + `/archive` + `/client` (GET/POST/PATCH) | Wedding CRUD | Wedding mgmt | Working |
| `/api/weddings/:id/{guests,tasks,vendors,events,files,budget,payments,activity,vendor-assignments}` | Per-wedding sub-resources | Wedding mgmt | Working |
| `/api/guests`, `/api/tasks`, `/api/vendors` (+ `/:id` PATCH/DELETE) | Global CRUD | Respective modules | Working |
| `/api/events/:id/attendance`, `/api/guest-events/:id` | Per-event guest attendance | RSVP | Working |
| `/api/leads` CRUD + `POST /api/leads/:id/convert` | Leads pipeline, lead→wedding conversion | CRM | Working |
| `/api/pnl-entries` CRUD | P&L entries | Finance | Working (one typecheck error at `core.ts:1072` — `netProfit` set on insert but omitted from the insert schema as a generated column) |
| `GET /api/analytics/revenue-forecast`, `GET /api/analytics/profit-loss` | Weighted pipeline forecast, P&L aggregation | Finance | Working |
| `/api/consultation/leads` CRUD + public `POST .../capture` | Consultation funnel | CRM | Working; capture endpoint is intentionally public (rate-limited globally at 1000 req/15 min — generous) |
| `POST /api/pspl-sheets/sync`, `GET /api/pspl-sheets/daily-update` | Google Sheets import/report | Sheets | Real code; requires `GOOGLE_SERVICE_ACCOUNT_KEY`; sheet IDs hardcoded in `pspl-sheets-integration.ts:9-10` |
| `POST /api/agents/dispatch`, `POST /api/agents/council`, `GET /api/agents/infer` | Ministry agent dispatch | Agent layer | Code present; **NO AUTH**; will 500 without `ANTHROPIC_API_KEY` |
| `POST /api/agents/skills/{enrich-lead,daily-brief,venue-recommendation,budget-consultation,luxury-content}` | Skill endpoints | Agent layer | Same — no auth, unconfigured, caller must supply all data |
| **Called by UI but DO NOT EXIST:** `/api/sol/chat`, `/api/sol/trigger/*`, `/api/telegram/set-webhooks`, `/api/telegram/health`, `/api/screenshot-logs*`, `/api/security-alerts*`, `/api/screenshots/capture`, `/api/client-access-logs` | — | Sol, Telegram, Security | **Missing backends** (callers are mostly dead pages, except `/admin/security` which is live and broken) |

---

## 5. Database / Schema Audit

Source of truth: `shared/schema.ts` (Drizzle, all tables prefixed `pspl_`). Migrations: `migrations/0001–0004`. Storage: `DatabaseStorage` (Drizzle/postgres) when `DATABASE_URL` set, else in-memory `MemStorage` fallback (`server/storage.ts:790`) — **without `DATABASE_URL` everything silently runs on RAM and loses data on restart.**

| Area | Tables | Used by code? |
|---|---|---|
| Weddings | `pspl_weddings`, `pspl_events` | ✅ Full CRUD |
| Guests / RSVP | `pspl_guests` (rsvp_status, dietary), `pspl_guest_events` | ✅ Full CRUD |
| Leads | `pspl_leads_pipeline` (rich profit fields), `pspl_consultation_leads` | ✅ Full CRUD |
| Proposals | ❌ No table — only `proposal_sent_at` columns on the two lead tables | Field-only |
| Vendors | `pspl_vendors`, `pspl_wedding_vendors` | ✅ Full CRUD |
| Payments | `pspl_payments`, `pspl_budget_items`, `pspl_pnl_entries` | ✅ Full CRUD |
| Content / media / social | ❌ None | — |
| Book | ❌ None | — |
| Agents | ❌ None (no agent_runs, no prompts table) | — |
| Memory | ❌ None | — |
| Approvals | ❌ None (validation gate is in-process keyword matching only) | — |
| Users/auth | `pspl_users` (+ Supabase auth upstream) | ✅ |
| Activity | `pspl_activity_logs` | ✅ Written by core routes, read by admin |
| **Schema-only (no server route touches them)** | `pspl_telegram_templates`, `pspl_telegram_messages`, `pspl_screenshot_logs`, `pspl_client_access_logs`, `pspl_security_alerts`, `pspl_client_access`, `pspl_client_documents`, `pspl_files` (partial — routes exist, no upload storage backend) | ⚠️ Dormant |

---

## 6. Integration Audit

| Integration | Status | Files | Env vars | Notes |
|---|---|---|---|---|
| **Supabase (auth + Postgres)** | ✅ Present, wired | `server/lib/supabaseServer.ts`, `client/src/lib/supabase*.ts`, `middleware/auth.ts`, `server/database.ts` | `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `ALLOWED_EMAILS`, `ADMIN_EMAILS` | The backbone. Dev-mode auth bypass exists (`LOCAL_PREVIEW_AUTH`), correctly disabled in production |
| **Claude API** | ⚠️ Partial — code, no config | `server/agents/baseAgent.ts` (`new Anthropic()`) | **`ANTHROPIC_API_KEY` — required but absent from `.env.example` and `server/env.ts`** | Agent layer dead-on-arrival until set |
| **Telegram** | ⚠️ Partial — code, not mounted | `server/integrations/telegram/*` (client, webhook, 3 bot routers, ~1,400 lines, `@ts-nocheck`), `services/reminders.ts` | `TELEGRAM_BOT_TOKEN_{CEO,TEAM,CLIENT}`, `TELEGRAM_CEO_CHAT_ID`, `TELEGRAM_TEAM_GROUP_ID` | Webhook router imported by nothing; `labs.ts` quarantine stub says these routes were deliberately unmounted. Reminders service starts only if `ENABLE_LABS=true` |
| **Google Sheets** | ⚠️ Partial — wired, needs key | `server/pspl-sheets-integration.ts`, mounted in `core.ts:1297-1335`, UI `PSPLSheetsSync.tsx` (lazy-loaded on dashboard) | `GOOGLE_SERVICE_ACCOUNT_KEY` | Real google-spreadsheet + JWT code. Spreadsheet IDs hardcoded |
| **Google Calendar** | ⚠️ Orphaned code | `server/services/calendar.ts` (real googleapis code) | `GOOGLE_SERVICE_ACCOUNT_JSON_BASE64`, `GOOGLE_CALENDAR_ID` | **Imported by nothing** |
| **Gmail / SMTP** | ❌ Orphaned + broken | `server/email-service.ts` | `SMTP_HOST/USER/PASS` (not in `.env.example`) | Imported by nothing, and `nodemailer.createTransporter` is not a function (should be `createTransport`) — hidden by `@ts-nocheck`; would crash on import |
| **WhatsApp** | ❌ Mock-only | Orphaned UI components `whatsapp/*.tsx`; env vars declared in `env.ts` | `WHATSAPP_API_KEY`, `WHATSAPP_PHONE_NUMBER_ID` | No server-side WhatsApp code exists at all |
| **Instagram** | ❌ Missing | Mock labels in orphaned `AdminSubTabs.tsx` only | — | — |
| **LinkedIn** | ❌ Missing | Mock labels only; `LINKEDIN_API_KEY` mentioned only in stale docs | — | — |
| **Canva / Obsidian / n8n** | ❌ Missing | Zero code | — | — |
| **Hermes** | ⚠️ External, not integrated | Zero code in this repo | — | Hermes Agent runs on a separate Hostinger VPS (`srv1651316.hstgr.cloud`, Mumbai, 2 Docker containers, running). This codebase has no API call, webhook, credential, or config pointing at it — the two systems are currently strangers |
| **GitHub** | ✅ (repo hosting) | — | — | — |
| **Railway / Nixpacks** | ✅ Present | `railway.json`, `nixpacks.toml`, `DEPLOYMENT_*.md` | `PORT` | Healthcheck `/api/health`, 120s timeout. Note: two hosting targets now exist (Railway config in-repo, Hermes VPS on Hostinger) — decide which hosts what to avoid drift |

---

## 7. Build / Lint / Test Results

Package manager: **npm** (`package-lock.json` present; no pnpm/yarn/bun lockfiles).

| Command | Result |
|---|---|
| `npm install` | ✅ Success |
| `npm run build` (`vite build && esbuild server/index.ts …`) | ✅ **Success** — with warning: main client chunk is **2,111.57 kB** (gzip 606 kB), over the 500 kB warning limit |
| `npm run check` (`tsc`) | ❌ **FAIL — 3 errors** (see below) |
| Lint | ⚠️ **No lint script and no ESLint/Prettier config exist** |
| Tests | ⚠️ **No test script, no test files, no test framework installed** |

Typecheck errors, verbatim:

```
client/src/components/dashboard/budget-tracker.tsx(319,52): error TS2339:
  Property 'isLoading' does not exist on type 'UseMutationResult<...>'.
client/src/components/dashboard/budget-tracker.tsx(321,43): error TS2339:
  Property 'isLoading' does not exist on type 'UseMutationResult<...>'.
server/routes/core.ts(1072,9): error TS2353: Object literal may only specify known
  properties, and 'netProfit' does not exist in type '{ updatedAt?: ...; }'.
```

Cause: React Query v5 renamed mutation `isLoading` → `isPending`; `netProfit` is a DB-generated column deliberately omitted from `insertPnlEntrySchema` but still set in the POST handler. Note the build passes anyway because esbuild/vite don't typecheck — **type errors are currently invisible in CI/deploys.** Also, 4 server files carry `// @ts-nocheck` (`webhook.ts`, `pspl-sheets-integration.ts`, `email-service.ts`, `reminders.ts`), so their real error count is unknown.

---

## 8. Risks

1. **`/api/agents/*` endpoints have no authentication** (`server/routes/index.ts:16`, `server/routes/agents.ts`). Once `ANTHROPIC_API_KEY` is set, anyone on the internet can burn your Claude credits and use your agents. Fix before configuring the key.
2. **Silent in-memory fallback**: without `DATABASE_URL`, `storage.ts:790` swaps in `MemStorage` — the app looks fine but all data vanishes on restart.
3. **Broken live screen**: `/admin/security` is reachable by admins and every button 404s (no `/api/screenshot-logs`, `/api/security-alerts` routes exist).
4. **Broken signup flow**: login page (`login.tsx:215`) links to `/signup`, which renders `NotFound` (App.tsx routes it to NotFound despite `signup.tsx` existing).
5. **Broken nav link**: sidebar links to `/telegram-setup`, also routed to `NotFound`.
6. **`email-service.ts` would crash if ever imported** (`nodemailer.createTransporter` typo) — currently harmless only because it's orphaned.
7. **Typecheck failing + `@ts-nocheck` files + no CI gate** — regressions ship silently.
8. **Large abandoned surface**: ~20 orphaned components (phase5 suite, Sol, WhatsApp, AdminSubTabs, client portal) and 6 dead pages create the illusion of features and will confuse future builds. `attached_assets/` (150+ files of screenshots/pasted logs) is checked into the repo.
9. **Hardcoded Google Sheet IDs** and hardcoded demo names in seed scripts.
10. **Validation gate is keyword-matching on output text** (`validationGate.ts`) — it flags an agent's *reply text*, does not gate any actual *action*, and nothing persists the approval decision. It's a label, not an enforcement layer (no agent currently has tools/side-effects, so exposure is zero today — but don't mistake it for a real gate when tools arrive).
11. **Duplicate concepts**: two lead tables (`leadsPipeline`, `consultationLeads`) with overlapping purposes; two privacy/terms implementations (server-rendered + React pages); two Supabase client files (`supabase.ts`, `supabaseClient.ts`).
12. **Global rate limit is permissive** (1000 req/15 min) and the public capture endpoint has no dedicated stricter limit or captcha.

---

## 9. Recommended Build Order

1. **Adopt this audit as the single source of truth** — delete or `/legacy`-quarantine the orphans it lists (dead pages, phase5 suite, Sol, WhatsApp UI, AdminSubTabs), remove the sidebar link to `/telegram-setup`, fix or remove the `/signup` link. *(Audit clarity)*
2. **Fix the 3 typecheck errors and add `npm run check` to the deploy path** — 30 minutes of work, stops silent regressions. *(Audit clarity)*
3. **Secure and ignite the agent layer**: add `requireAuth` to `/api/agents/*`, add `ANTHROPIC_API_KEY` to `.env.example` + `env.ts` + Railway, smoke-test `/api/agents/dispatch`. *(Revenue + Nuptial AI foundation)*
4. **Wire `dailyBrief` to real data**: build a small server job that pulls pending payments (`pspl_budget_items` overdue), hot leads, tasks, and weddings from the DB and calls the existing skill — expose as `GET /api/agents/daily-brief`. This makes the 8 AM founder brief real. *(Revenue)*
5. **Receivables view**: an `/admin-pl` tab listing overdue `payment_due_date` budget items and pending payments — the data already exists. *(Revenue)*
6. **Public RSVP capture**: tokenized guest link (reuse the `pspl_client_access` dormant table) → guest self-serve RSVP updating `pspl_guests.rsvp_status` + `pspl_guest_events`. *(RSVP / Nuptial AI)*
7. **Agent run logging + approval queue tables** (`pspl_agent_runs`, `pspl_approvals`) and a minimal Agent Control page (dispatch box, run history, pending approvals). This is the real seed of the command centre. *(Nuptial AI)*
8. **Content engine v1**: `pspl_content_items` table + UI over the existing `luxuryContent` skill — draft → Pankhury approves → mark posted (manual posting; no Instagram/LinkedIn API yet). *(Media/LinkedIn)*
9. **LinkedIn/Media layer**: only after #8 proves the approval loop — start with drafts-and-approvals, not auto-posting. *(Media/LinkedIn)*
10. **Book OS and the Hermes bridge** — Book OS is greenfield (spec first). For Hermes: it already runs on its own Hostinger VPS, so the work is an integration contract — e.g. Hermes calls this system's `/api/agents/dispatch` and CRM APIs with a service token — not a rebuild. Do this only after step 3 secures those endpoints. *(Book OS, voice layer)*

---

## 10. Final Verdict

**Usable today** (with Supabase + env configured): weddings, events, guests/attendance, vendors, tasks, budgets, payments, leads pipeline, consultation funnel with public capture form, P&L analytics, activity logs. This is a functioning internal wedding CRM.

**Needs fixing before use:** typecheck errors (2 files); `/admin/security` page (remove or build its backend); signup and telegram-setup dead links; agent routes need auth + API key before anyone touches them; confirm `DATABASE_URL` is set in production so you're not on the in-memory store.

**Build next:** ignite the Ministry of Experts (steps 3–4 above) and the receivables/RSVP quick wins — they reuse what already works.

**Don't touch yet:** Telegram bot code (deliberately quarantined; revive only behind `ENABLE_LABS` after the agent layer is stable), the dormant security/surveillance tables, WhatsApp, Book OS, and voice — no foundation exists for them, and the orphaned mock components should be deleted rather than extended.

---
---

# Deep Trace Appendix

Requested follow-up: verification by import/route tracing rather than keyword search.

## A. Page-by-Page Trace (UI → component → API → DB → external)

Legend: **REAL-DB** = real API call → Drizzle → Postgres. **DEAD-API** = calls a route that doesn't exist. **STATIC** = no data fetching.

| Page file | Routed at | Key imports | API calls | Verdict |
|---|---|---|---|---|
| `dashboard.tsx` | `/`, `/dashboard` | Sidebar, PinkPriorityView, DailyDigestCard, lazy(PSPLSheetsSync), featureFlags | `/api/leads`, `/api/pnl-entries`, `/api/tasks`, `/api/analytics/revenue-forecast`; Sheets sync → `/api/pspl-sheets/sync` | REAL-DB (+ real Sheets when key set) |
| `admin.tsx` | `/admin` | Sidebar, CalendarView, BudgetTracker | `/api/weddings`, `/api/weddings/:id/{events,guests,tasks,vendors}` | REAL-DB |
| `admin-pl.tsx` | `/admin-pl` | PnLChart, ExportTools, WatermarkLayer, useSecurityMonitoring | `/api/pnl-entries`, `/api/analytics/{profit-loss,revenue-forecast}`; monitoring hook also fires `/api/client-access-logs` (**DEAD-API**, silent failure) | REAL-DB + one dead call |
| `admin-security.tsx` | `/admin/security` | AdminCommandCenter, PermissionGate, WatermarkLayer | `/api/screenshot-logs*`, `/api/security-alerts*`, `/api/screenshots/capture` | **DEAD-API (broken screen)** |
| `leads.tsx` | `/leads` | PermissionGate, ColdLeadAlert | `/api/leads` CRUD, `/api/leads/:id/convert`, `/api/tasks` | REAL-DB |
| `consultation-funnel.tsx` | `/consultation-funnel` | (ui only) | `/api/consultation/leads` CRUD | REAL-DB |
| `strategy-session.tsx` | `/strategy-session` (public) | (ui only) | POST `/api/consultation/leads/capture` | REAL-DB |
| `analytics.tsx` | `/analytics` | Sidebar, weddingSelection | `/api/weddings`, `/api/weddings/:id/{guests,tasks}` | REAL-DB |
| `wedding-workspace.tsx` | `/workspace`, `/weddings/:id/workspace` | Sidebar, weddingSelection | 8 endpoints incl. attendance, activity, archive | REAL-DB |
| `guest-management.tsx` | `/guests` | Sidebar, guest-modal | `/api/weddings/:id/guests`, `/api/guests/:id` | REAL-DB |
| `vendor-directory.tsx` | `/vendors` | Sidebar, vendor-modal | `/api/vendors` CRUD, assignments | REAL-DB |
| `task-management.tsx` | `/tasks` | Sidebar, task modals | `/api/weddings/:id/tasks`, `/api/tasks/:id` | REAL-DB |
| `daily-summary.tsx` | `/daily-summary` | generateDailySummary (client util), ColdLeadAlert | `/api/leads`, `/api/pnl-entries`, `/api/tasks` | REAL-DB inputs, **summary is client-side arithmetic, not AI** |
| `login.tsx` | `/login` | Supabase auth | Supabase | Real; broken `/signup` link |
| `onboarding.tsx` | `/onboarding` | — | none | STATIC |
| `privacy.tsx`, `terms.tsx`, `not-found.tsx` | various | — | none | STATIC |
| `signup.tsx` | **not routed** (route renders NotFound) | Supabase auth | Supabase | ORPHAN |
| `sol-dashboard.tsx` | **dead** (`/sol`→NotFound) | — | `/api/sol/chat`, `/api/sol/trigger/*` | ORPHAN + DEAD-API |
| `telegram-setup.tsx` | **dead** (`/telegram-setup`→NotFound, but sidebar links to it) | telegram-modal | `/api/telegram/set-webhooks` | ORPHAN + DEAD-API |
| `admin-logs.tsx` | **not routed at all** | — | `/api/telegram/health` | ORPHAN + DEAD-API |
| `client-portal.tsx`, `role-test.tsx` | **dead** (→NotFound) | ClientWelcomeFlow | — | ORPHAN |

## B. Component → Business Module Map

**Live components** (transitively imported from a routed page):

| Component | Module | Data |
|---|---|---|
| `layout/sidebar.tsx` | Shell | static nav (1 broken link) |
| `dashboard/pink-priority-view.tsx` | Dashboard/Tasks | real `/api/tasks` |
| `dashboard/daily-digest-card.tsx` | Dashboard | props from dashboard (real) |
| `dashboard/calendar-view.tsx`, `budget-tracker.tsx` | Wedding mgmt / Payments | real (budget-tracker has the 2 type errors) |
| `dashboard/wedding-overview-cards.tsx`, `event-timeline.tsx`, `guest-management.tsx`, `task-management.tsx`, `vendor-directory.tsx` (components) | Wedding mgmt | real, used inside admin/workspace |
| `modals/{guest,task,smart-task,vendor,event}-modal.tsx` | respective CRUD | real |
| `leads/…` used via `leads.tsx`; `notifications/ColdLeadAlert.tsx` | CRM | real `/api/leads`, client-side staleness math |
| `reports/PnLChart.tsx`, `ExportTools.tsx` | Finance | real + client-side PDF (jspdf) |
| `integrations/PSPLSheetsSync.tsx` | Sheets | real (lazy on dashboard) |
| `security/AdminCommandCenter.tsx`, `WatermarkLayer.tsx`, `hooks/useSecurityMonitoring.ts` | "Security" | reachable but DEAD-API |
| `auth/ProtectedRoute.tsx`, `PermissionGate.tsx` | Auth | real Supabase session |

**Orphan components** (imported by nothing reachable — the "fake OS" layer): `admin/AdminSubTabs.tsx` (PR/social mock), `ai/AISuggestionEngine.tsx`, `analytics/ClientHeatmap.tsx`, `automation/AutomationTriggers.tsx`, `client/ClientPortal.tsx`, `client/ClientWelcomeFlow.tsx`, all 8 `phase5/*` (Phase5Dashboard, LeadManagementModule, MemoryLayerAI, ConsultationCustomizer, CalendarAutoFollowups, ClientFolderGenerator, DestinationWeddingWorkflow, MBAStructureInputs), `sol/SolAIDashboard.tsx`, `security/ScreenshotSurveillance.tsx`, `whatsapp/WhatsAppBotManager.tsx`, `whatsapp/WhatsAppIntegration.tsx`, `integrations/GoogleSheetsSync.tsx` (superseded by PSPLSheetsSync), `leads/EnhancedLeadsView.tsx`, `ai/…` — plus orphan server files: `email-service.ts`, `services/calendar.ts`, `integrations/telegram/webhook.ts` (and its 3 bot routers, reachable only via the labs-gated reminder service's telegramClient import), `dto.ts` (check before deleting).

**Modules with zero live components:** Media/PR, Social, LinkedIn, Book OS, Agent Control, Voice.

## C. Mock vs Real — one-line classification per screen

- **Real API + real DB:** dashboard, admin, admin-pl (minus monitoring hook), leads, consultation-funnel, strategy-session, analytics, workspace, guests, vendors, tasks, daily-summary (inputs).
- **Static placeholder:** onboarding, privacy, terms.
- **Local-state / client-computed only:** daily-summary's summary text, ColdLeadAlert staleness logic, ExportTools PDF.
- **Mock arrays in state:** AdminSubTabs (PR campaigns, AI suggestions), AISuggestionEngine, Phase5 suite, SolAIDashboard, WhatsApp components — all orphaned.
- **Real UI calling nonexistent APIs (broken):** admin-security; dead pages sol-dashboard / telegram-setup / admin-logs.

## D. Agent Layer Inspection

| Aspect | Finding |
|---|---|
| Agents | 6 — CEO, Sales, Wedding Director, Operations, Content, Finance (`server/agents/*.ts`). Each is a system prompt + model choice; well-written, PSPL-specific prompts (Content agent encodes PS voice rules and bans AI-slop phrases) |
| Dispatch | `dispatcher.ts` — naive keyword-scoring `inferRole()`, explicit role override, `dispatchToAll()` council mode (5 agents in parallel) |
| Tools | **None.** `baseAgent.ts` sends a single `messages.create` call with optional JSON context. No tool use, no function calling, no DB access, no retrieval |
| Real actions vs text | **Text-only.** No agent can execute anything. The five skills are prompt wrappers; `enrichLead` "research" is pure model knowledge — no web search, no data source |
| Approval | `validationGate.ts` keyword-scans the *output text* and sets `requiresApproval: true` on the response object. Nothing stores, queues, or enforces it; `gatedExecution()` exists but has zero callers |
| Logging | **None.** No persistence of runs, tokens, costs, or decisions. Not even console logging |
| Memory | **None.** Stateless single-turn calls; no conversation history, no memory table |
| Scheduling / automation | **None in the agent layer.** The only scheduler in the repo is the labs-gated Telegram `reminderService` (in-memory, unrelated to agents). No cron for the 8 AM brief |
| Config | Models per CLAUDE.md (`claude-sonnet-5` / `claude-haiku-4-5-20251001`). `new Anthropic()` requires `ANTHROPIC_API_KEY` — **not declared anywhere in the repo's env handling** |
| Security | Mounted without `requireAuth` (`routes/index.ts:16`) |
| UI | None. No page calls `/api/agents/*` |

**Bottom line:** a clean, well-structured text-generation layer — genuinely good bones — but it is a *library*, not an operating system: no key, no auth, no tools, no memory, no logs, no queue, no schedule, no UI.

## E. Dashboard Shell Readiness

Checked against the target command-centre concept:

| Capability | Present today? | Closest existing thing |
|---|---|---|
| PS Command (founder view) | ⚠️ Partial | `dashboard.tsx` is a profit-focused founder dashboard; no command/dispatch input |
| PSPL Command (company ops) | ⚠️ Partial | `admin.tsx` + `wedding-workspace.tsx` cover wedding ops only |
| Agent Control | ❌ No | Nothing calls the agent APIs; `AdminCommandCenter` is surveillance UI, not agent control |
| Module Status | ⚠️ API only | `GET /api/health/config` reports env/DB readiness; no UI renders it |
| Approval Queue | ❌ No | `requiresApproval` flag exists in memory only; no table, no screen |
| Agent Logs | ❌ No | No run persistence at all; `pspl_activity_logs` covers CRUD actions, not agents |
| Memory | ❌ No | `MemoryLayerAI.tsx` is an orphaned mock; no memory table or service |

**Conclusion:** the existing dashboard is a good CRM shell to *mount* a command centre into (sidebar, auth, permission gates all work), but none of the seven command-centre capabilities exist yet — the honest starting point is 0/7 with usable scaffolding.
