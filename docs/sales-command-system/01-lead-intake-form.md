# 01 — Lead Intake Form & Master Lead Sheet

**Purpose:** every enquiry — Instagram DM, referral WhatsApp, website form, phone call — lands in ONE place, structured identically, within 2 hours. A lead that isn't in the sheet doesn't exist.

## A. Google Form (website / link-in-bio / QR at events)

**Form title:** *Begin Your PSPL Journey*
**Intro text:** "Tell us a little about your celebration. Pankhury's team personally reviews every enquiry and responds within one business day."

| # | Question | Type | Required |
|---|----------|------|----------|
| 1 | Your name | Short text | Yes |
| 2 | WhatsApp number | Short text | Yes |
| 3 | Email | Short text | No |
| 4 | What are we celebrating? | Dropdown: Wedding / Engagement–Roka / Anniversary–Vow renewal / Corporate event / Social celebration | Yes |
| 5 | Tentative date(s) or month | Short text | Yes |
| 6 | Destination in mind (or "help us choose") | Short text | Yes |
| 7 | Approximate guest count | Dropdown: Under 100 / 100–250 / 250–500 / 500+ | Yes |
| 8 | Which services interest you? | Checkboxes: Full turnkey planning / Wedding design & decor / Venue booking / Hospitality & RSVP / Logistics / Corporate event management | Yes |
| 9 | Investment range you're considering | Dropdown: ₹35L–₹50L / ₹50L–₹1Cr / ₹1Cr–₹2Cr / ₹2Cr+ / Prefer to discuss | Yes |
| 10 | How did you hear about PSPL? | Dropdown: Instagram / Google / Attended a PSPL wedding / Friend or family referral / Venue or vendor referral / Press / Other | Yes |
| 11 | Anything you'd love us to know? | Paragraph | No |

Design notes: keep it to one page, PSPL logo, no CAPTCHAs, mobile-first. Question 9's lowest band starts at ₹35L deliberately — the form itself pre-qualifies.

## B. WhatsApp intake (DMs and referrals — most PSPL leads)

Don't send a form link to a warm WhatsApp lead; it feels like a call centre. Instead the responder (assistant or AI-drafted) collects the same fields conversationally:

> "So lovely to hear from you, [Name]! ✨ To make sure Pankhury and the team give you our best thinking before we speak — may I ask:
> 1. What's the celebration, and roughly when?
> 2. A destination in mind, or shall we dream one up together?
> 3. Around how many guests?
> 4. And is there an investment range you're planning around, so we recommend the right direction?"

Rules: ask all four in ONE message (busy people answer lists), never ask what they already told you, log answers into the sheet the same day.

## C. Phone-call intake

Whoever takes the call fills the same fields into the sheet during or immediately after the call. Minimum viable capture: name, number, event type, month, guest count, source. Everything else can be collected on WhatsApp afterwards.

## D. Master Lead Sheet — `Leads` tab

One row per lead. These exact columns (order matters — first 8 are what you see on a phone):

| Col | Field | Notes |
|-----|-------|-------|
| A | Lead ID | `L-2026-001` sequential |
| B | Name | Primary contact |
| C | Phone (WhatsApp) | **Dedupe key** — search before adding |
| D | Event Type | Wedding / Corporate / Social |
| E | Tier | A / B / C / D (from doc 02) |
| F | Status | New → Contacted → Qualifying → Qualified → Proposal Sent → Negotiation → Won / Lost / Dormant |
| G | Next Action | Free text, e.g. "Send Udaipur options" |
| H | Next Action Date | **The column the daily routine runs on** |
| I | Email | |
| J | Event Date(s) | Or month if tentative |
| K | Destination | |
| L | Guest Count | |
| M | Budget Band | From form/conversation |
| N | Services Wanted | |
| O | Source | Attribution — never leave blank |
| P | Referrer Name | If source is referral |
| Q | Score | Numeric W-score or C-score |
| R | Score Notes | Which answers drove the score |
| S | Decision Makers | e.g. "Bride + her father (funds)" |
| T | Enrichment Brief | AI-generated 5-liner (System 1) |
| U | Date Added | |
| V | Last Contact Date | Update on every touch |
| W | Proposal Sent Date | |
| X | Quoted Value (₹) | |
| Y | Lost Reason | Mandatory when Status = Lost |
| Z | Conversation Log | Newest first, one line per touch |

**Data-validation dropdowns** on D, E, F, M, O — free-typed statuses destroy dashboards.

## E. Intake SOP (human assistant)

1. New enquiry appears (any channel) → search sheet column C for the phone number. Existing? Update that row, don't create a new one.
2. Create the row with whatever is known. Status = `New`, Next Action = "First response", Next Action Date = today.
3. Send/queue the first response within **2 business hours** (warm channels) — speed is the #1 conversion lever at every price point.
4. Run the enrichment prompt (below), paste result into column T.
5. Once qualification answers arrive → score per doc 02 → set Tier → set cadence per doc 03.

## F. AI prompts for this system

**Extraction prompt (cheap model, e.g. claude-haiku-4-5):**
> You are the PSPL lead intake processor. From the enquiry text below, extract: name, phone, email, event_type (Wedding/Corporate/Social), event_date_or_month, destination, guest_count, budget_band, services, source, referrer, free_notes. Output as one row of pipe-separated values matching the PSPL Leads sheet columns B,C,I,D,J,K,L,M,N,O,P. Use `?` for unknown fields — never guess. Then list the unknown fields as "TO ASK".
> Enquiry: [paste]

**Enrichment prompt:**
> You are the PSPL lead researcher. Lead: [name, city, company/family details, event type, source]. Produce a 5-line brief: (1) who they likely are professionally/socially, (2) probable budget comfort based on signals — cite the signals, (3) likely decision makers for an Indian [wedding/corporate] client of this profile, (4) urgency read, (5) ONE personalisation hook for the first message. Mark anything uncertain with "(unverified)". Do not invent facts.

## G. QC checklist
- [ ] No row with blank Source or blank Next Action Date
- [ ] Phone number searched before row creation (no duplicates)
- [ ] First response within 2 business hours, logged in column Z
- [ ] Enrichment brief contains at least one verifiable fact, uncertainties marked
- [ ] Budget band recorded as stated by the lead, not as hoped

## H. Weaknesses & risks
- **Garbage in:** if assistants free-type instead of using dropdowns, the dashboard dies. Lock validations.
- **Instagram DM leakage:** DMs answered casually and never logged is the biggest leak. Rule: no substantive DM reply until the row exists.
- **Enrichment hallucination:** AI inventing family/company facts is a reputational landmine. The "(unverified)" convention and human skim are mandatory.
- **Form friction at luxury tier:** some UHNW referrals will never fill a form — the WhatsApp conversational intake exists exactly for them.

## I. Fastest version today / 10x version
- **Today:** the sheet + the four-question WhatsApp message saved as a Quick Reply.
- **10x:** website form → Supabase `leads` table → auto-enrichment (`server/skills/leadEnrichment.ts`) → Telegram alert to Pankhury with the brief and a suggested first reply, one tap to approve.
