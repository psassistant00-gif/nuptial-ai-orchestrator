# PSPL Sales Command System

The complete sales operating system for **Pankhury Sharma & Co. / PSPL Weddings** — luxury destination weddings and premium corporate events, Delhi NCR.

Built for four outcomes:
1. **Revenue in 30–90 days** — faster follow-up, zero leaked leads, tiered effort on the leads that can actually close.
2. **Founder independence** — Pankhury touches only decisions and relationships; the system (AI + assistant) does everything else.
3. **Repeatability** — every script, cadence, and score in this folder is an asset, not a memory in someone's head.
4. **10+ hours/week saved** — measured against the baseline of manual WhatsApp chasing, ad-hoc proposals, and mental-load follow-ups.

## The documents

| # | File | What it is |
|---|------|------------|
| 00 | [`00-top-10-systems-map.md`](00-top-10-systems-map.md) | The 10 repeatable PSPL tasks that must become systems — condensed operating manual for each |
| 01 | [`01-lead-intake-form.md`](01-lead-intake-form.md) | Lead intake form (Google Form + WhatsApp intake script) and the master sheet columns |
| 02 | [`02-qualification-and-scoring.md`](02-qualification-and-scoring.md) | Qualification questions + wedding client scoring + corporate client scoring |
| 03 | [`03-follow-up-schedule.md`](03-follow-up-schedule.md) | Follow-up cadence by lead tier, with stop rules |
| 04 | [`04-whatsapp-scripts.md`](04-whatsapp-scripts.md) | WhatsApp scripts — warm leads, cold/dead revival |
| 05 | [`05-email-scripts.md`](05-email-scripts.md) | Email scripts for hotels and venues (rates, holds, site visits, escalation) |
| 06 | [`06-proposal-and-payment-followup.md`](06-proposal-and-payment-followup.md) | Proposal follow-up scripts + payment/receivables follow-up scripts |
| 07 | [`07-dashboard-and-ceo-review.md`](07-dashboard-and-ceo-review.md) | Daily sales dashboard structure + weekly CEO review format |
| 08 | [`08-ai-daily-operator-prompt.md`](08-ai-daily-operator-prompt.md) | The exact instructions a cheaper AI model runs every day to operate this system |
| 09 | [`09-pankhury-daily-30min-routine.md`](09-pankhury-daily-30min-routine.md) | Pankhury's 30-minute daily sales routine |
| 10 | [`10-quality-control-and-risks.md`](10-quality-control-and-risks.md) | QC checklists (anti-generic guards) + weaknesses and risks of each component |

## How the pieces connect

```
Lead arrives (Instagram / referral / website / WhatsApp)
        │
        ▼
01 Intake form  ──►  Master Lead Sheet (one row per lead)
        │
        ▼
02 Qualification call/chat ──► Score (Wedding: W-score, Corporate: C-score)
        │
        ▼
Tier assigned (A/B/C/D) ──► 03 Follow-up cadence auto-scheduled
        │
        ├── 04 WhatsApp scripts (warm / revival)     ─┐
        ├── 05 Venue emails (availability, holds)     ├── drafts by AI (08),
        ├── 06 Proposal + payment follow-ups          ─┘   approved by human
        │
        ▼
07 Daily dashboard (AI compiles) ──► 09 Pankhury's 30-min routine
        │
        ▼
07 Weekly CEO review (Friday) ──► decisions, pricing, pipeline pruning
```

**Rule that governs everything:** the AI drafts, researches, scores, and schedules. A human (Pankhury or assistant) approves anything a client, hotel, or vendor will actually see. This mirrors `server/agents/validationGate.ts` — client-facing communication is a validation zone, always.

## Fastest version you can implement TODAY (90 minutes)

1. **(20 min)** Create one Google Sheet, `PSPL Sales Command`, with the `Leads` tab columns from doc 01. Paste every active lead you can remember into it — even half-filled rows.
2. **(10 min)** Save the Google Form from doc 01 (or just pin the WhatsApp intake questions from doc 01 as a saved reply).
3. **(15 min)** Score today's active leads with the 2-minute quick-score in doc 02. Write the tier (A/B/C/D) in the Tier column.
4. **(20 min)** Send the Day-appropriate follow-up from doc 04/06 to every A and B lead that hasn't heard from you in 3+ days. Personalise one line each.
5. **(15 min)** Save the top 6 WhatsApp scripts from docs 04 and 06 as WhatsApp Business "Quick Replies" (`/warm1`, `/proposal2`, `/pay1` etc.).
6. **(10 min)** Block a daily 30-minute calendar slot titled **"Sales Command — do not move"** and put doc 09 in the event description.

No software build required. The Telegram/Sheets automation comes later; the sheet + scripts + routine produce revenue this week.

## The 10x version (next 3 months)

Already partially scaffolded in this repo (`server/agents/sales.ts`, `server/skills/leadEnrichment.ts`, `server/skills/dailyBrief.ts`).

**Month 1 — Wire the pipes.**
- Lead intake form posts into Supabase (`leads` table) instead of only Sheets; Sheets stays as the mirror Pankhury sees.
- Sales Agent auto-runs lead enrichment (`skills/leadEnrichment.ts`) on every new lead and writes the briefing to the lead row.
- 8 AM daily brief (`skills/dailyBrief.ts`) extended with the Daily Sales Dashboard from doc 07, delivered via CEO Telegram bot.

**Month 2 — Automate the cadence.**
- Follow-up scheduler service: reads Tier + Last Contact, generates due follow-ups each morning, drafts the message with the correct script, queues for one-tap approval in Telegram (validation gate stays on).
- Payment reminder engine off the receivables sheet — drafts, never sends, until approved.
- Proposal tracker: proposal sent → automatic Day 2/5/9/14 follow-up drafts.

**Month 3 — Compound the advantage.**
- Venue email automation: availability requests to hotel partners generated and (after approval) sent from a `venues@` inbox; replies parsed into the venue database.
- Lost-lead revival campaign runs monthly on its own (drafts batch → Pankhury approves in 10 minutes).
- Weekly CEO review auto-compiled Friday 5 PM: pipeline movement, conversion by source, revenue forecast vs target, and the three decisions that need Pankhury.
- Scoring model recalibrated against actual closed/lost data from the quarter.

**Definition of done for the 10x version:** a new lead gets researched, scored, tiered, and receives a founder-quality first response within 2 hours — with Pankhury spending under 60 seconds on it.
