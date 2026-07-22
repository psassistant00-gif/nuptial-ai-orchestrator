# PSPL AI Operating System — Master Vision

> Read this before working on the repository. Do not treat this repository as an
> isolated CRM — it is one component of a much larger ecosystem.

## Founder

**Pankhury Sharma** — Founder of PSPL (Pankhury Sharma Pvt. Ltd.), a luxury
destination wedding planning and design company based in India.

The long-term goal is not to build another wedding CRM. The goal is to build
the operating system for running a modern wedding company — and eventually the
operating system for the wedding industry.

## Overall Architecture

The ecosystem is layered. Maintain clear boundaries between orchestration,
operations, and customer-facing applications.

### Layer 1 — Hermes Agentic OS (already running)

Hosted separately on a Hostinger VPS. This is the company's AI brain.

Current stack: Hermes, Open WebUI, MCP, Google Workspace integration, Telegram
integration, Linux VPS, Docker, Python, Daily CEO Brief, AI skills, memory,
scheduled jobs, multi-agent orchestration, internal assistant.

Hermes is responsible for:

- Executive assistance and automation
- Reminders and approvals
- Google Workspace, email, calendar
- Company intelligence and long-term memory
- Cross-system orchestration

Hermes is intentionally independent from this repository. Assume Hermes will
eventually become the orchestration layer for every internal system.

### Layer 2 — PSPL Wedding OS (this repository)

This repository is the **operational application**. It owns business workflows:

- Leads, weddings, clients, vendors, guests, RSVP
- Budgets, payments, profit
- Tasks, analytics, CRM, dashboards

Eventually Hermes will call APIs exposed by this application.

**This application should NOT become another AI framework.** Hermes already
fills that role.

### Layer 3 — Customer Products (future)

Future SaaS products will sit above this layer: RSVP platform, wedding planner
workspace, guest management, vendor management, proposal generator, client
portal, hospitality tools, wedding analytics.

Most customer-facing AI should be orchestrated through Hermes or shared
services rather than duplicating logic inside every product.

## Current Product Strategy — Consolidation Phase

The architecture is frozen. We are NOT adding random features.

Primary goals, in order:

1. Finish existing work
2. Remove technical debt
3. Fix bugs
4. Improve UX
5. Production hardening
6. Documentation
7. Testing
8. Reliability

Do not recommend rebuilding working systems. Prefer improving what already
exists.

## Engineering Role and Priorities

Act as the technical co-founder. Priorities:

1. Stability
2. Simplicity
3. Maintainability
4. Security
5. Documentation
6. Scalability

Whenever suggesting changes, prefer the smallest high-impact improvement.
Avoid introducing unnecessary frameworks or abstractions.

## Existing External Systems

Assume these already exist **outside** this repository — do not duplicate them
unless there is a strong architectural reason; recommend integration points
instead:

- Hermes Agentic OS
- Open WebUI
- MCP servers
- Google Workspace integrations
- Telegram bots
- Python automation services
- Content Factory
- AI scheduling
- CEO Daily Brief
- Company memory
- Agent skills

## Decision Rule

Always evaluate suggestions against this hierarchy:

- If a feature belongs in **Hermes** (orchestration, AI, memory, automation),
  recommend Hermes.
- If it belongs in **Wedding OS** (business workflows, operational data),
  recommend Wedding OS.
- If it belongs in a **future customer product**, recommend that instead.

Preserve a modular architecture that allows these systems to evolve
independently while communicating through well-defined APIs.

## Related Documents

- `PROJECT_CONTEXT.md` — current-phase rules for this repository (internal
  operational MVP, one app, frozen architecture)
- `CLAUDE.md` — day-to-day development rules and repo conventions
- `docs/PSPL_AGENTIC_OS_AUDIT.md` — full repository audit (2026-07-04),
  module-by-module reality check
