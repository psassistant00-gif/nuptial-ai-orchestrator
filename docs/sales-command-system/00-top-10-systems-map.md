# PSPL — Top 10 Repeatable Tasks That Must Become Systems

Working backwards from: revenue in 30–90 days, founder independence, 10+ hours/week saved, premium authority. Each entry below is a condensed operating manual: what the system does, who runs it, the AI prompt seed, the human SOP, the tracking asset, the QC guard, the main risk, the today-version, and the 10x-version.

Systems 1–4 are the **Sales Command System** and are fully built out in docs 01–09 of this folder. Systems 5–10 are specified here so they can be built next using the same pattern.

---

## System 1 — Lead Intake & Enrichment
- **Trigger:** any new enquiry (Instagram DM, referral, website, WhatsApp, phone).
- **Owner:** AI drafts + assistant enters; Pankhury never does data entry.
- **What it does:** captures every lead into one master sheet within 2 hours; AI enriches (family/company background, budget signals, event context) before the first real conversation.
- **AI prompt seed:** "Extract lead fields from this enquiry text into the intake schema; then produce a 5-line enrichment brief: who they are, likely budget band, decision makers, urgency signals, one personalisation hook."
- **Human SOP:** doc 01. **Asset:** Master Lead Sheet (doc 01). **QC:** no lead row may have an empty Source or Next Action. **Risk:** duplicate leads from multiple channels — dedupe on phone number.
- **Today:** the Google Sheet + WhatsApp intake questions. **10x:** intake → Supabase → auto-enrichment via `skills/leadEnrichment.ts` → Telegram notification with brief.

## System 2 — Qualification, Scoring & Follow-up Cadence
- **Trigger:** lead has answered qualification questions (or 48h passed without answers).
- **What it does:** converts gut feel into a W-score/C-score and a tier; the tier dictates a written follow-up cadence so no lead depends on memory.
- **AI prompt seed:** "Score this lead using the PSPL W-score rubric. Show the sub-scores, the tier, the recommended cadence, and the single biggest unknown to resolve next."
- **Human SOP:** docs 02–03. **Asset:** Score columns in the master sheet. **QC:** every score must cite which answers drove it — no naked numbers. **Risk:** over-trusting scores on thin data; a D-tier by silence is not a D-tier by budget.
- **Today:** 2-minute quick-score. **10x:** dispatcher routes new leads to Sales Agent which scores automatically and schedules cadence tasks.

## System 3 — Client Communication Library (WhatsApp + Email)
- **Trigger:** any recurring conversation moment — first reply, proposal chase, payment chase, revival, venue request.
- **What it does:** removes "what do I write?" from daily life. Every message starts from a proven script and gets one personalised line.
- **AI prompt seed:** "Draft the [script name] for [lead], personalised with [detail from lead row]. PS voice: warm, assured, specific, zero emoji spam, zero pressure language. Under 90 words."
- **Human SOP:** docs 04–06. **Asset:** scripts saved as WhatsApp Quick Replies + Gmail templates. **QC:** doc 10 anti-generic checklist — a message that could have been sent by any planner is a failed message. **Risk:** scripts fossilising; refresh quarterly from real conversations that worked.
- **Today:** save 6 quick replies. **10x:** AI drafts the day's entire outbound queue; Pankhury approves in one Telegram pass.

## System 4 — Sales Dashboard & CEO Review
- **Trigger:** daily 8 AM (dashboard), Friday 5 PM (review).
- **What it does:** one screen that answers "where is the money and what needs me today?" — pipeline value, overdue follow-ups, proposals aging, payments due.
- **AI prompt seed:** doc 08 (the full daily operator prompt).
- **Human SOP:** docs 07 + 09. **Asset:** dashboard tab in the master sheet; weekly review doc. **QC:** dashboard must fit one phone screen; if it scrolls twice it's a report, not a dashboard. **Risk:** dashboard theatre — numbers nobody acts on. The 30-min routine (doc 09) is what makes the dashboard matter.
- **Today:** manual tab in the sheet. **10x:** extend `skills/dailyBrief.ts` to compile and push it to the CEO Telegram bot.

## System 5 — Proposal Factory
- **Trigger:** lead reaches "qualified — wants proposal."
- **What it does:** assembles a luxury proposal from modular blocks (cover narrative, venue options, design direction, scope matrix, investment bands, terms) instead of writing each from scratch. Target: first draft in 30 minutes, not 2 days.
- **AI prompt seed:** "Assemble a PSPL proposal draft for [lead] using the block library: pick 3 venue options from the venue database matching [budget/dates/guest count], write the cover narrative referencing [their story detail], populate the investment table for the [₹X] band. Flag every block you were unsure about."
- **Human SOP:** assistant assembles → Pankhury edits narrative + pricing only (the two taste zones) → send via doc 06 flow.
- **Asset:** proposal block library (Google Docs/Canva templates), proposal tracker tab. **QC:** every proposal must contain at least 3 details unique to that couple/company; pricing always checked by Pankhury. **Risk:** template smell — clients at this level detect boilerplate instantly.
- **Today:** save your best past proposal as a master template with [BRACKETED] slots. **10x:** proposal generation as a `server/skills/` module with venue database integration.

## System 6 — Venue & Hotel Relationship Engine
- **Trigger:** weekly refresh + per-event availability requests.
- **What it does:** maintains the venue database (rates, capacities, contacts, commission terms, blackout dates) and runs the availability/hold/site-visit email flows (doc 05) so venue intel is an asset, not Pankhury's phonebook.
- **AI prompt seed:** "Given event dates [X], guest count [Y], budget band [Z], vibe [W], shortlist 5 venues from the database with fit rationale; draft availability request emails for the top 3."
- **Human SOP:** assistant sends approved emails, logs replies same day. **Asset:** venue database tab/table. **QC:** any rate older than 6 months is marked STALE and re-verified before quoting. **Risk:** quoting stale rates to clients — embarrassing and margin-destroying.
- **Today:** one tab with your top 25 venues and last-known rates. **10x:** `skills/venueRecommendation.ts` reading a live Supabase venue table, auto-refresh emails weekly.

## System 7 — Founder Authority Content Engine
- **Trigger:** 3 posts/week, batched monthly.
- **What it does:** builds Pankhury's public authority as a luxury wedding designer — real weddings, design POVs, behind-the-scenes decisions, client stories (with consent). Authority is the cheapest lead source at the luxury tier.
- **AI prompt seed:** "From these raw notes/photos of [wedding], draft 3 Instagram concepts in PS voice: one design-decision story, one emotional client moment, one authority POV. Hooks first. No AI slop, no generic wedding clichés." (Uses `skills/luxuryContent.ts` rules.)
- **Human SOP:** monthly 2-hour batch: Pankhury voice-notes stories → AI drafts → Pankhury approves/edits → assistant schedules. **Asset:** content calendar tab + hook library. **QC:** if the caption could sit on a competitor's page unchanged, reject it. **Risk:** publishing is a validation zone — nothing goes live without Pankhury.
- **Today:** voice-note 5 stories from your last wedding; get drafts. **10x:** Content Agent pipeline with a reviewed queue.

## System 8 — Client Onboarding & Expectation-Setting
- **Trigger:** contract signed / booking amount received.
- **What it does:** the first 7 days after signing decide the whole relationship. Standard welcome sequence: welcome message, team introductions, planning timeline, communication protocol (who to WhatsApp for what), payment schedule, document checklist.
- **AI prompt seed:** "Generate the onboarding pack for [client]: welcome message in PS voice, milestone timeline working back from [wedding date], payment schedule from [contract terms], and the RSVP/logistics data request list."
- **Human SOP:** assistant sends the sequence over 7 days from templates; Pankhury makes one personal welcome call. **Asset:** onboarding checklist + templates (extend existing `CLIENT_ONBOARDING_GUIDE.md`). **QC:** every client confirms in writing they've seen the payment schedule. **Risk:** over-automation here feels cold at luxury tier — the founder call is non-negotiable.
- **Today:** write the 7-day sequence once from the last client you onboarded well. **10x:** triggered automatically on deal-won status with reminders via Operations Agent.

## System 9 — Receivables & Payment Discipline
- **Trigger:** daily scan of the payment schedule.
- **What it does:** every payment milestone tracked; reminders drafted before due dates (gentle) and after (firm, escalating) using doc 06 scripts. Cash flow stops depending on Pankhury remembering.
- **AI prompt seed:** "Scan the receivables sheet. List payments due in 7 days, due today, and overdue. Draft the appropriate reminder for each using the payment scripts, matched to relationship stage. Flag anything overdue >21 days for founder escalation."
- **Human SOP:** assistant sends approved reminders; Pankhury only handles >21-day escalations personally. **Asset:** receivables tab (doc 07). **QC:** reminder tone must match milestone — pre-wedding chases are warm, post-wedding closures are businesslike. **Risk:** money movement is a hard validation zone; AI never sends payment links.
- **Today:** list every outstanding milestone in one tab; send the two most overdue reminders. **10x:** Finance Agent runs this inside the 8 AM brief.

## System 10 — Post-Wedding Harvest (Testimonials, Referrals, Content Rights)
- **Trigger:** 7 days after each wedding/event.
- **What it does:** systematically converts every finished event into the three assets it should produce: a testimonial, 2–3 referral introductions, and content/photo usage consent. This is the highest-ROI, most-skipped task in the business.
- **AI prompt seed:** "Draft the post-wedding harvest sequence for [client]: a thank-you note referencing [specific moment], a testimonial request with 3 guiding questions, a soft referral ask, and a photo-usage consent request."
- **Human SOP:** assistant sends at day 7, day 21 (nudge), day 45 (referral check-in). Pankhury sends the thank-you personally. **Asset:** harvest tracker tab. **QC:** testimonial questions must be specific ("what surprised you about the sangeet?") — generic asks get generic praise. **Risk:** asking too early (emotions high but chaos higher) or never asking at all.
- **Today:** send the harvest sequence to your last 3 completed weddings. **10x:** auto-triggered 7 days post-event; testimonials flow into the content engine (System 7).

---

**Build order:** 1→4 now (this folder), 5 and 9 in Month 1 (direct revenue impact), 6 and 10 in Month 2, 7 and 8 in Month 3.
