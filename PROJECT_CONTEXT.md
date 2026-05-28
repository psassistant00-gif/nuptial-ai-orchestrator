# Project Context

## Product Identity

This repository is one app: **Nuptial AI Orchestrator**.

Do not split it into separate apps, products, auth systems, database shells, routing shells, or dashboards.

## Internal Module Structure

The app has three internal modules:

1. **PSPL CRM**
   - Lead pipeline
   - Client pipeline
   - Task pipeline
   - Internal PSPL operating workflows

2. **Wedding Workspace**
   - Wedding records
   - Events
   - Guests
   - Vendors
   - Budget and operational wedding data

3. **AI Orchestrator**
   - Automation
   - Reports
   - Assistant workflows
   - Integrations

## Naming Rule

Keep the product identity as **Nuptial AI Orchestrator**.

Use PSPL CRM, Wedding Workspace, and AI Orchestrator only as module names inside the single app.

Clean naming gradually where needed, but do not rename the product or introduce new product identities.

## Architecture Rule

Future work must preserve:

- One frontend app
- One backend/API surface
- One auth model
- One database model
- One route shell
- One deployable internal MVP

Prefer stability, persistence, role access, and deployability over expansion.

## Current Phase: Internal PSPL Operational MVP

The app has crossed out of idea stage. Treat the architecture as temporarily frozen.

Do not add new modules, dashboards, auth systems, database shells, public portals, SaaS features, billing, AI orchestration features, or experimental automation during this phase.

The active priority is internal PSPL operational testing only:

1. Clean obvious UI bugs.
2. Improve loading and error states only where broken.
3. Keep unused experimental routes/components unreachable unless they are explicitly approved for removal.
4. Verify CRUD operations against real PSPL usage.
5. Verify permissions across `admin`, `partner`, and `wedding_planner_executive`.
6. Stabilize Wedding Workspace flows.
7. Verify activity logging for core workflow changes.
8. Verify no active route crashes after refresh or navigation.
9. Maintain a simple internal deployment checklist.

Client and vendor login remain frozen for MVP v1. Client and vendor records remain operational data inside weddings.

Temporary credentials must be changed after first live login. Do not keep shared temporary passwords active once the PSPL team begins using the system.
