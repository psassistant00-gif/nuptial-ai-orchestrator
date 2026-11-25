# Commercial pilot: options for founder decision

These are proposals, not market-researched prices. No competitor pricing was checked for this document; the numbers below are placeholders to be set by the founder. Nothing is published or promised to anyone.

## Who pays for what
- **Couples** get a private space (itinerary, guest list, payments, replies) that makes their planner look excellent. They do not choose software; PSPL does.
- **Guests** use free personal links. No guest ever pays or installs.
- **Planners (PSPL, later other planners)** are the buyer. The value they pay for: fewer WhatsApp threads chasing RSVPs, travel and pickups on one board, couples who stop asking "where are we on guests?".

## Option 1: Included with PSPL planning (recommended for the pilot)
Offer it free to the first 3-5 PSPL couples as part of the existing service. Purpose: prove it on real weddings, collect testimonials and numbers (replies per day, hours of coordination saved, guest-link open rate). Cost to PSPL: hosting and a Supabase project (confirm current plan prices before approval).

## Option 2: Per-wedding fee (after the pilot)
Charge per wedding on top of the planning fee, scaled to guest count (for example tiers by guests: up to 150, 151-400, 400+). **Placeholder: ₹__ / ₹__ / ₹__.** Simple to explain, matches how weddings are priced, no recurring billing.

## Option 3: Planner subscription (to sell to other planners)
Monthly plan per planning firm with a limit on active weddings. **Placeholder: ₹__ per month for up to __ active weddings.** Needs billing, multi-tenant separation between planning firms, and support. **The product is not multi-tenant between firms today** (all planners see the weddings the existing staff model allows), so Option 3 is out of reach until that is built.

## Pilot programme for existing PSPL clients
1. Pick 3 upcoming weddings with different sizes and an engaged couple each. Founder chooses.
2. Run the onboarding in `docs/PILOT_DEPLOYMENT.md` section B, with a planner present for the first couple session.
3. Success measures, recorded per wedding: days from guest-list creation to 80% replied; number of guests who opened their link; WhatsApp chase messages avoided (planner's own count); couple and planner satisfaction (one question each, 1-10, plus one sentence).
4. Weekly 20-minute review of the backlog and bugs; fixes shipped on the staging branch first.
5. Written consent from each couple for how guest data is used and when it will be deleted (privacy notice pending counsel review).
6. Stop rule: any real-data incident, or a wedding where the app adds work instead of removing it, pauses the pilot for that wedding.

## Source-code ownership and export
- Code lives in the existing GitHub repository, branch `claude/guest-experience-module`. No new repository or duplicate application was created.
- PSPL owns what is built for it in this repository; confirm with counsel that contractors and AI-assisted work are covered by the agreements you hold. **Not legal advice.**
- Data export: all data is in one Postgres database (Supabase). A full export is `pg_dump`; per-wedding export of guests and replies is not yet a button. **Open backlog item.**
- Third-party licences were not audited in this session (`npm audit` findings are in `docs/SECURITY_REVIEW.md`).

## Decisions needed
Which option for the pilot; which 3 weddings; who sets prices later; whether to open the product to other planners (needs multi-tenant work).
