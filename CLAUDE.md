# PSPL Nuptial AI Orchestrator — CLAUDE.md

> **Read `PROJECT_VISION.md` first.** This repository is Layer 2 (the
> operational Wedding OS) of the larger PSPL AI Operating System. It is not an
> isolated CRM, and it should not become another AI framework — Hermes (Layer
> 1, external VPS) is the orchestration/AI brain. `PROJECT_CONTEXT.md` holds
> the current-phase rules.

## Project Purpose

This is the AI operating system for **PS Premier Luxury (PSPL)** — a luxury wedding company in India. The system orchestrates a Ministry of Experts (specialist agents), reusable skills, and strict human validation zones across the Hermes orchestration layer.

## Stack

- **Runtime**: Node.js + TypeScript (Express)
- **Database**: Supabase (PostgreSQL via Drizzle ORM)
- **Bots**: Telegram (CEO bot, Team bot, Client bot)
- **AI**: Claude API (claude-sonnet-5 for agents, claude-haiku-4-5-20251001 for fast ops)
- **Frontend**: React + Vite + Tailwind
- **Deployment**: Railway / Nixpacks

## Directory Structure

```
server/
  agents/          # Ministry of Experts — specialist agent definitions
  skills/          # Reusable PSPL skill modules
  integrations/    # Telegram bots, WhatsApp, Sheets
  routes/          # Express API routes
  services/        # Calendar, reminders, email
```

## PSPL AI Operating Principles

1. **Launch specialists, not generalists** — Route tasks to the correct Ministry agent, never dump everything into one prompt.
2. **Write implementation specs before building** — Every new module starts with a spec, not code.
3. **Use interviews to discover requirements** — Ask one question at a time before generating anything.
4. **Verify before execution** — All high-risk actions require human approval (see Validation Zones below).
5. **Turn successful workflows into skills** — After completing a new workflow, extract it into `server/skills/`.
6. **Automate operations, augment taste** — Automate research, reports, and routing. Never automate creative decisions, client relationships, or luxury judgment.

## Ministry of Experts

| Agent | File | Responsibility |
|-------|------|----------------|
| CEO Agent | `agents/ceo.ts` | Strategic decisions, daily briefs, founder priorities |
| Sales Agent | `agents/sales.ts` | Leads, qualification, follow-ups, proposals |
| Wedding Director | `agents/weddingDirector.ts` | Design, guest experience, rituals, timelines |
| Operations Agent | `agents/operations.ts` | Vendors, logistics, payments, checklists |
| Content Agent | `agents/content.ts` | PS founder brand, Instagram, luxury tone |
| Finance Agent | `agents/finance.ts` | Receivables, profitability, budget consultations |

Route incoming requests through `agents/dispatcher.ts` which reads task type and delegates to the correct agent.

## Human Validation Zones

### ALWAYS require human approval before executing:
- Money movement (payments, invoices, payment links)
- Client-facing communications (proposals, contracts, WhatsApp messages)
- Public content publishing (Instagram, blog posts)
- Wedding timelines and design decisions
- Legal documents and vendor contracts
- Budget approvals above ₹10,000

### Fully autonomous (no approval needed):
- Internal research and briefings
- Lead enrichment (family background, company)
- Draft captions and content (not publishing)
- Competitor analysis
- Venue database updates
- Daily summary reports
- Internal task creation

See `server/agents/validationGate.ts` for the enforcement layer.

## PSPL Skills Library

| Skill | File | Purpose |
|-------|------|---------|
| Venue Recommendation | `skills/venueRecommendation.ts` | Budget-aware luxury venue matching |
| Luxury Content | `skills/luxuryContent.ts` | PS voice — emotional, no AI slop |
| Budget Consultation | `skills/budgetConsultation.ts` | ₹35L / ₹50L / ₹1CR wedding tiers |
| Lead Enrichment | `skills/leadEnrichment.ts` | Family + company research briefing |
| Daily Brief | `skills/dailyBrief.ts` | 8 AM founder brief — payments, leads, tasks |

## Automation Tiers

### Fully Automated
- Lead arrives → research → briefing → draft proposal → notify Pankhury
- 8 AM daily brief (payments, leads, trends, tasks, revenue)
- Weekly venue database refresh

### Augmented (human taste required)
- Wedding design: AI moodboards + research, Pankhury decides
- Founder content: AI drafts, hooks, editing — Pankhury approves voice
- Client relationships: AI remembers and suggests, Pankhury connects

## Development Rules

- Never skip the validation gate for high-risk actions
- Agent system prompts live in `agents/` — keep them focused and role-specific
- Skills must include: process steps, gotchas, and required approval flags
- Model defaults: `claude-sonnet-5` for complex reasoning, `claude-haiku-4-5-20251001` for fast/cheap ops
- All Telegram bot responses must be <4096 chars (Telegram limit)
