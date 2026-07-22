# Hermes ↔ Wedding OS Bridge — Implementation Plan

**Date:** 2026-07-22
**Status:** Spec — approved for build after founder review
**Architectural owners:** Bridge API = WEDDING_OS. Orchestration, briefs, scheduling, delivery = HERMES. No new source of truth is created.

Every Wedding OS claim below is verified against code in this repository
(file:line references). Hermes-side claims come from founder-provided context
and are marked **REPORTED — verify on VPS** where this repo contains no
evidence.

---

## 1. Verified Current State

### 1.1 Wedding OS data model (relevant tables, `shared/schema.ts`)

| Table | Key fields for the bridge | Verified |
|---|---|---|
| `pspl_leads_pipeline` (`schema.ts:189`) | `clientName`, `currentStage` (New / Call Booked / Proposal Sent / Follow-Up / Won / Lost), `probability`, `expectedRevenue`, `expectedWeightedProfit`, `proposalSentAt`, `lastContactDate`, `nextFollowUpDate`, `riskNotes`, `decisionMaker`, `owner` | ✅ Full CRUD via `/api/leads` |
| `pspl_budget_items` (`schema.ts:133`) | `estimatedCost`, `actualCost`, `paidAmount`, `paymentDueDate`, `paymentStatus` (pending / partial / paid / overdue), `weddingId`, `vendorId` | ✅ Full CRUD |
| `pspl_payments` (`schema.ts:151`) | `amount`, `paymentDate`, `weddingId`, `budgetItemId` | ✅ Full CRUD |
| `pspl_weddings`, `pspl_events`, `pspl_tasks` | wedding dates, task `dueDate`/`status`/`priority` | ✅ Full CRUD |
| `pspl_wedding_vendors` (`schema.ts:92`) | vendor assignment + contract amounts (confirmation gaps = ops risk) | ✅ Full CRUD |
| `pspl_pnl_entries` (`schema.ts:226`) | `revenue`, `expenses`, `netProfit` (generated) | ✅ Full CRUD + `/api/analytics/*` |
| `pspl_agent_actions` (`schema.ts:350`) | `level`, `riskScore`, `entityType`, `entityId`, `payload`, `status`, `approvedBy`, `executedAt` | ✅ Routes live in `server/routes/agentActions.ts` with `requireAuth` + `requirePermission` |
| `pspl_activity_logs` (`schema.ts:337`) | audit trail written by core routes | ✅ |

**Existing safeguards to reuse (do not rebuild):**

- `requireAuth` — Supabase bearer token + email allowlist (`server/middleware/auth.ts:97-164`)
- Approval queue with role→level map and `AUTO_EXECUTE_MAX_RISK = 3` (`shared/agentActions.ts:26-47`)
- Activity logging helper pattern (`server/routes/agentActions.ts`)

**Known gap (fixed in Milestone 0):** `/api/agents/*` is mounted with **no
authentication** (`server/routes/index.ts:17`, `server/routes/agents.ts`), and
`ANTHROPIC_API_KEY` is absent from `server/env.ts` and `.env.example`.

### 1.2 Hermes state — REPORTED, verify on VPS before Milestone 1

- Hostinger VPS Mumbai, Docker, Hermes agent + CLI + Web UI, Open WebUI, one MCP server — reported running
- Profiles (`pankhury-ceo`, `pspl-sales-followup`, `pspl-operations`, `pspl-marketing`, `nuptial-ai-product`) — reported existing
- Google Workspace MCP, Telegram delivery, memory, skills, session search — reported working
- **Gateway reported STOPPED** → scheduled jobs may not deliver. This is a Milestone 1 exit blocker: verify and restart before wiring crons.
- Profile-specific cron jobs — reported not yet created
- Nothing in this repository references the VPS: no URL, credential, or webhook (verified by search). The two systems are currently strangers.

**VPS verification checklist (run on Hermes before build):** gateway process
up; cron scheduler firing; Telegram delivery working; outbound HTTPS to the
Railway app allowed; a secrets store for the bridge token.

---

## 2. Bridge Design

### 2.1 Principles

1. **Wedding OS DB is the single operational source of truth.** Hermes reads
   through the bridge; it never gets DB credentials. No parallel Sheets CRM.
2. **Read-only first.** Writes come later and only through the existing
   `pspl_agent_actions` approval queue — never direct table writes.
3. **This repo does not grow an orchestration brain.** The Ministry of
   Experts stays as-is (dormant text utilities); Hermes owns reasoning,
   memory, scheduling, delivery.

### 2.2 Authentication — service token

A dedicated machine identity, separate from human Supabase auth:

- New env var `HERMES_SERVICE_TOKEN` (≥32 random bytes, generated once,
  stored in Railway env + Hermes VPS secrets).
- New middleware `requireServiceAuth` (`server/middleware/serviceAuth.ts`):
  reads `Authorization: Bearer <token>`, compares with
  `crypto.timingSafeEqual`, rejects 401 otherwise. Sets
  `req.serviceActor = "hermes"`.
- Bridge disabled entirely unless both `ENABLE_HERMES_BRIDGE=true` and the
  token are set (router not mounted → 404, fail-closed).
- Every bridge request writes a `pspl_activity_logs` row
  (`action: "bridge:<endpoint>"`, actor `hermes`).

Rejected alternatives: a Supabase service user (mixes machine and human auth,
weakens the email allowlist); mTLS (overkill for one client); IP allowlist
alone (VPS IP can change; may be added *in addition* later).

### 2.3 Endpoints — Milestone 1 (read-only)

New router `server/routes/bridge.ts`, mounted at `/api/bridge` behind
`requireServiceAuth`. All responses JSON, shaped for prompt consumption
(flat, pre-aggregated, ISO dates, amounts in ₹ integer).

| Endpoint | Backs | Source tables |
|---|---|---|
| `GET /api/bridge/ping` | health + version + DB reachability | — |
| `GET /api/bridge/revenue-at-risk` | Revenue Recovery Dashboard | `budget_items`, `payments`, `leads_pipeline`, `pnl_entries` |
| `GET /api/bridge/leads/follow-ups` | Sales Follow-up Brief | `leads_pipeline` |
| `GET /api/bridge/proposals/aging` | Sales Follow-up Brief | `leads_pipeline` |
| `GET /api/bridge/operations/risks` | Operations Risk Scan | `weddings`, `tasks`, `wedding_vendors`, `budget_items`, `leads_pipeline.riskNotes` |
| `GET /api/bridge/brief/founder` | Daily Founder Brief | composite of the above |

### 2.4 Write path — Milestone 2 (approved actions only)

`POST /api/bridge/actions` → validates against `insertAgentActionSchema` →
inserts a `pspl_agent_actions` row with `createdBy = null`,
`payload.source = "hermes"`.

- `riskScore <= AUTO_EXECUTE_MAX_RISK (3)` **and** level `internal_note` /
  `task_create`: executed immediately (e.g. set `lastContactDate`, create an
  internal task), `status = "executed"`, activity-logged.
- Everything else: `status = "pending"` — approved by a human in the app via
  the existing `agentActions` routes. Money movement, client-facing
  communication, and deletions are **never** auto-executed, matching the
  CLAUDE.md validation zones.
- `GET /api/bridge/actions/:id` lets Hermes poll outcome for its own memory.

---

## 3. View / Brief Specifications

All computed server-side in the bridge router; thresholds constant-defined at
the top of `bridge.ts`.

### 3.1 Revenue Recovery Dashboard (`/api/bridge/revenue-at-risk`)

```
{
  overduePayments: [{ weddingId, weddingName, budgetItemId, category,
    description, amountDue,            // (actualCost ?? estimatedCost) - paidAmount
    paymentDueDate, daysOverdue, vendorName }],
  totalOverdueAmount,
  agingProposals: [{ leadId, clientName, expectedRevenue, proposalSentAt,
    daysSinceProposal, currentStage, owner }],   // stage in (Proposal Sent, Follow-Up), > 5 days
  untouchedHotLeads: [{ leadId, clientName, expectedWeightedProfit,
    lastContactDate, daysSinceContact }],        // probability >= 0.6, no contact > 3 days
  expectedClosesThisWeek: [{ leadId, clientName, expectedRevenue, eventDate }],
  highestLeverageAction: string                  // rule-based: largest ₹ item across lists
}
```

### 3.2 Daily Founder Brief (`/api/bridge/brief/founder`)

Sections, in order: `revenueAtRisk` (summary of 3.1), `paymentsToCollect`
(top 5 by amount), `leadsRequiringAction` (top 5 by weighted profit),
`proposalFollowUps`, `clientRisks` (from 3.4), `todaysTop5` (open tasks by
priority + dueDate), `foundersDecisionQueue` (pending `agent_actions`),
`blockers` (overdue tasks assigned > 3 days). Hermes profile `pankhury-ceo`
renders this into the morning Telegram message — tone and narrative are
Hermes's job; the endpoint returns facts only.

### 3.3 Sales Follow-up Brief (`/leads/follow-ups` + `/proposals/aging`)

`follow-ups` returns leads where `nextFollowUpDate <= today` OR
(`currentStage NOT IN (Won, Lost)` AND `lastContactDate` > 7 days), with
`suggestedPriority` = weighted-profit rank. `proposals/aging` buckets
`proposalSentAt` into 5/10/21-day bands. Hermes drafts the follow-up
messages (its skill), and any *send* is a Milestone-2 pending action —
client-facing comms always require approval.

### 3.4 Operations Risk Scan (`/operations/risks`)

```
{
  weddingsNext30Days: [{ weddingId, name, date, daysOut }],
  overdueTasks:       [{ taskId, title, weddingId, dueDate, assignee, priority }],
  vendorGaps:         [{ weddingId, category, issue }],   // wedding < 60 days out with no
                                                          // confirmed vendor in key categories
  paymentLinkedRisks: [{ weddingId, amountUnpaid, daysToWedding }],
  clientRiskNotes:    [{ leadId, clientName, riskNotes }] // non-empty riskNotes on active leads
}
```

---

## 4. Milestones

### Milestone 0 — Secure the surface (prerequisite, ~1 day)

1. Add `requireAuth` to the `/api/agents` mount (`server/routes/index.ts:17`).
2. Add `ANTHROPIC_API_KEY`, `HERMES_SERVICE_TOKEN`, `ENABLE_HERMES_BRIDGE` to
   `.env.example` and `server/env.ts` (optional list).
3. Add CI workflow: `npm run check` + `npm run build` on every PR.

### Milestone 1 — Read-only bridge (2–3 days)

4. `server/middleware/serviceAuth.ts` + `server/routes/bridge.ts` (endpoints §2.3).
5. Storage queries in `server/storage.ts` (`getOverduePayments`,
   `getFollowUpQueue`, `getProposalAging`, `getOperationsRisks`).
6. Activity logging on every bridge call.
7. Hermes side (on VPS, not this repo): verify gateway, store token, create
   3 crons — `pankhury-ceo` 9:00 IST founder brief, `pspl-sales-followup`
   9:30 IST, `pspl-operations` 8:30 IST — each `GET` its endpoint and
   deliver via Telegram.
   **Exit criterion:** founder receives 3 real-data briefs on Telegram for
   3 consecutive days.

### Milestone 2 — Approved writes (3–5 days, starts only after M1 exit)

8. `POST /api/bridge/actions` + `GET /api/bridge/actions/:id` (§2.4).
9. Minimal approval surface in the app: a "Pending Agent Actions" list +
   approve/reject buttons over the existing `agentActions` routes (the API
   already enforces roles; only the screen is missing).
10. First write use-cases: log follow-up sent (auto, risk 2), create task
    (auto, risk 3), draft client follow-up message (pending, risk 7).

### Milestone 3 — Monitoring (2 days)

11. Extend `GET /api/health/config` with bridge status (enabled, token set,
    last successful bridge call timestamp).
12. Hermes cron wrapper: on any brief failure → immediate Telegram alert to
    founder ("Founder brief FAILED: <error>") — no more silent failures like
    the Content Factory cron.
13. External uptime check (UptimeRobot or similar, free tier) on
    `/api/health` and the VPS.

---

## 5. Environment Variables

| Var | Where | Required | Purpose |
|---|---|---|---|
| `HERMES_SERVICE_TOKEN` | Railway + Hermes VPS | For bridge | Bearer token for `/api/bridge/*` |
| `ENABLE_HERMES_BRIDGE` | Railway | For bridge | Fail-closed mount flag |
| `ANTHROPIC_API_KEY` | Railway | Only for in-repo skills | Ministry/skills; NOT needed for M1 |
| `WEDDING_OS_BASE_URL` | Hermes VPS | Yes | e.g. `https://<railway-app>.up.railway.app` |

Existing required vars unchanged (`server/env.ts:1-9`).

## 6. Files to Modify / Create

| File | Change |
|---|---|
| `server/middleware/serviceAuth.ts` | **new** — timing-safe token middleware |
| `server/routes/bridge.ts` | **new** — endpoints §2.3–2.4 |
| `server/routes/index.ts` | mount bridge (flag-gated); add `requireAuth` to agents mount |
| `server/storage.ts` | new aggregate queries (M1 step 5) |
| `server/env.ts`, `.env.example` | new vars |
| `.github/workflows/ci.yml` | **new** — typecheck + build gate |
| `client/src/pages/agent-actions.tsx` | **new (M2)** — approval list |
| `server/routes/agents.ts` | unchanged except now behind auth; no expansion |

## 7. Tests (first test infrastructure in the repo)

Add `vitest` + `supertest` (`npm run test`, wired into CI):

- `serviceAuth`: no token → 401; wrong token → 401; correct → 200; bridge
  disabled → 404.
- Aging/threshold math: unit tests on the storage aggregates with seeded
  fixtures (overdue = due date past AND paidAmount < cost, etc.).
- `POST /api/bridge/actions`: risk 2 auto-executes; risk 7 stays pending;
  invalid payload → 400.
- Response-shape snapshots for the four read endpoints (Hermes prompt
  stability depends on the shape).

## 8. Rollback Plan

- **Instant kill:** unset `ENABLE_HERMES_BRIDGE` (or rotate
  `HERMES_SERVICE_TOKEN`) in Railway → bridge 404s; app unaffected.
- The bridge adds no schema migrations in M1 (read-only). M2 uses the
  existing `pspl_agent_actions` table — no new tables, so no migration
  rollback needed.
- Hermes crons are independent; disabling them stops delivery without
  touching the app.
- All changes land as normal PRs on `consolidation-sprint-1`; revert = git
  revert of the bridge PR.

## 9. Deprecations / Removals (aligned with consolidation)

1. **PR #16** — close or cherry-pick founder-dashboard + AI note parser
   (founder decision pending). Its parallel `pspl_leads`/`pspl_payments`
   tables must NOT merge as-is — they duplicate the verified source of truth.
2. **`pspl-wedding-os/`** — separate FastAPI+MongoDB app; violates the
   one-app rule. Recommend: extract anything useful, then delete directory.
3. **Orphaned UI** (~20 components: phase5 suite, Sol, WhatsApp, AdminSubTabs,
   ScreenshotSurveillance) + dead routes (`/signup` link, `/telegram-setup`
   sidebar link, `/admin/security` broken screen) — delete in a dedicated
   cleanup PR.
4. **`server/email-service.ts`** — orphaned and crashes on import
   (`createTransporter` typo); delete (Hermes owns email via Gmail MCP).
5. **In-repo Ministry expansion — frozen.** Skills remain as text utilities
   behind auth; memory/scheduling/routing stay in Hermes per PROJECT_VISION.

## 10. Open Items Requiring Founder Action

1. Verify + restart the Hermes gateway on the VPS (blocks M1 delivery).
2. Generate `HERMES_SERVICE_TOKEN`; set in Railway and VPS.
3. Add `GOOGLE_SERVICE_ACCOUNT_JSON` + `ANTHROPIC_API_KEY` GitHub Actions
   secrets (separate issue: Content Factory cron fails daily without them).
4. Decide PR #16 (close vs cherry-pick) and `pspl-wedding-os/` (delete vs archive).
5. Confirm `DATABASE_URL` is set in Railway production (otherwise the app
   silently runs in-memory — `server/storage.ts:790`).
