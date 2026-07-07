# 10 — Quality Control & Risk Register

Component-level QC checklists live inside docs 01–09. This document is the system-level layer: the anti-generic standard, the cross-cutting QC rituals, and the honest risk register.

## A. The anti-generic standard (the whole game at luxury tier)

A PSPL message/proposal/post passes only if **all four** hold:

1. **The Swap Test** — could this exact output be sent to a different client, or by a different planner, unchanged? If yes → fail. Every output needs at least one detail only PSPL knows about *this* client.
2. **The Voice Test** — does it sound like Pankhury on a good day (warm, assured, specific, a little playful) rather than a corporate concierge? Banned vocabulary: "gentle reminder", "kindly do the needful", "we are pleased to inform", "dream wedding" (as filler), stacked emojis, exclamation clusters.
3. **The Truth Test** — every fact, number, availability claim, and urgency statement is verifiable in the sheet or contract. Scarcity used only when real. AI-provided facts marked "(unverified)" until checked.
4. **The Taste Boundary** — automation never made a creative, pricing, or relationship *decision*. AI drafts and researches; humans decide design, money, and moments of emotion. (Enforced in code by `server/agents/validationGate.ts` — client-facing comms, payments, publishing are approval-gated.)

## B. Cross-cutting QC rituals

| Cadence | Ritual | Owner | Time |
|---------|--------|-------|------|
| Daily | Approval pass — every outbound draft human-reviewed via its "Personalisation used" line | Pankhury | in the 30-min routine |
| Daily | Hygiene FIX LIST from the AI operator actioned same day | Assistant | 10 min |
| Weekly | Follow-up discipline audit (review section 5): % executed, blank Next Action Dates, first-response times | AI compiles, Pankhury reads | in review |
| Weekly | Spot-check 3 AI scores + 3 sent messages against rubric and voice rules | Assistant | 15 min |
| Monthly | Script refresh: fold Pankhury's edits + best real conversations back into docs 04–06; retire scripts clients have started recognising | Assistant + AI | 45 min |
| Quarterly | Scoring recalibration against Won-Lost Log: do A-tiers actually close more? Adjust weights | AI proposes, Pankhury approves | 1 hr |
| Quarterly | Venue database rate re-verification (stale >6 months = re-confirm before quoting) | Assistant | half day |

## C. System-level risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|------|-----------|--------|------------|
| 1 | **Founder bypasses her own system** (answers DMs directly, deals live only in her head) | High | System dies quietly | The rule is behavioural: no substantive reply until the lead row exists. Assistant is licensed to chase Pankhury for unlogged conversations — that's part of the job. |
| 2 | **Approval fatigue → rubber-stamping → a wrong-name/wrong-amount send** | Medium | Severe (brand) | "Personalisation used" line makes verification 3 seconds; payment amounts always human-verified against contract; volume kept ≤15 drafts/day by tiering. |
| 3 | **AI hallucination in enrichment or drafts** | Medium | Severe (a made-up "fact" about a family) | Never-invent rules in every prompt, "(unverified)" convention, MISSING-field convention, human approval gate. |
| 4 | **Single assistant dependency** (system runs, but on one person) | Medium | High | Everything is documented in this folder — a new assistant is productive in 2 days. That's the point of writing it down. |
| 5 | **Sheet as single point of failure** (deletion, formula rot, permissions) | Medium | High | Protected Dashboard tab, weekly dated backup copy, migration to Supabase (`leads` table) in the 10x build with Sheets as mirror. |
| 6 | **Templates fossilise / market hears the same scripts from us twice** | Medium | Medium | Monthly script refresh ritual; scripts are scaffolding — the personalised line is the product. |
| 7 | **Tiering error buries a whale** (UHNW lead who refuses budget talk lands in C) | Low-Med | High | Referral-source and decision-access weighting; the "offer bands" technique; weekly review section 3 watches for A-tier patterns by source; Pankhury can manually pin any lead to A. |
| 8 | **Cadence perceived as pushy at luxury tier** | Low-Med | Medium | Value-per-touch rule, stop rules, ceilings-not-quotas, W-5/P-6 graceful exits that leave the door open. |
| 9 | **WhatsApp number flagged for volume** | Low | High | Human-scale sending, WhatsApp Business API path (already in this repo) for the 10x version. |
| 10 | **Metrics gamed** (follow-ups "executed" as low-value pings to score 100% discipline) | Low | Medium | Weekly spot-check reads actual sent messages, not just counts. |

## D. What this system deliberately does NOT automate

Stating the negative space so nobody "improves" it away later:

- **Pricing decisions** — AI populates investment tables from approved bands; Pankhury sets and changes prices.
- **Design and creative direction** — AI moodboards and researches; taste is the product being sold.
- **The first founder call and every emotional moment** — congratulations, conflict, escalation, condolence.
- **Sending anything external** — drafts always, sends never (until a human approves).
- **Saying yes to a client** — deal acceptance is a founder decision; some revenue is worth refusing.

## E. Failure indicators (watch monthly)

The system is failing if: Block 2 items roll over 3+ days running · first-response time creeps past 4 hours · Pankhury's approval pass regularly exceeds 15 minutes · two clients mention getting "similar messages" · pipeline value grows while win-rate falls (vanity pipeline) · the assistant can't answer "what happens to a new lead?" without opening this folder. Each has a named fix in its component doc — the review's job is to notice early.
