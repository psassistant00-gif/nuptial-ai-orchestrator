# 07 — Daily Sales Dashboard & Weekly CEO Review

## Part 1 — Daily Sales Dashboard

**Purpose:** one phone screen, ready by 8 AM, answering exactly one question: *"Where is the money, and what needs a human today?"* If it scrolls more than twice it has failed.

### Google Sheet structure — workbook `PSPL Sales Command`

| Tab | Contents |
|-----|----------|
| `Leads` | Master lead sheet (doc 01) — the single source of truth |
| `Dashboard` | Formula-driven summary below — no manual typing on this tab |
| `Receivables` | One row per payment milestone: Client, Milestone, Amount, Due Date, Status, Days Overdue, Last Reminder, Next Step |
| `Proposals` | One row per live proposal: Lead, Sent Date, Value, Days Out, Cadence Stage (P-1…P-6), Next Touch Date |
| `Venues` | Venue database: Property, City, Contact, Rates, Rate Date, Hold Status, Notes |
| `Won-Lost Log` | Every closed deal: date, value, source, days-to-close, lost reason — feeds the weekly review and score recalibration |

### `Dashboard` tab layout (top to bottom = priority order)

**Block 1 — Money now**
- 💰 Pipeline value (sum of Quoted Value where Status ∈ Proposal Sent/Negotiation)
- 📄 Proposals live: count + total value + oldest proposal age in days
- 🔴 Receivables overdue: count + total ₹ (from `Receivables`)
- 🟡 Receivables due ≤7 days: count + total ₹

**Block 2 — Today's actions (the working list)**
- Follow-ups due today (rows where Next Action Date ≤ today, sorted Tier then date) — Lead, Tier, Action, Script ID
- ⚠️ AT RISK flags: verbal-yes >10 days without booking amount; A-tier silent >5 days; proposal at Day 14+
- Collisions check: any client due for two different touches today (merge them)

**Block 3 — Flow health (glance only)**
- New leads yesterday / this week (with source split)
- Leads awaiting first response **right now** (target: zero)
- This week: proposals sent, deals won (₹), deals lost (reason)

Formulas: standard `COUNTIFS`/`SUMIFS` off `Leads`, `Receivables`, `Proposals`. Conditional formatting: red for overdue anything, amber for due-today, green for done.

### Who builds it each morning
- **Today-version:** the formulas do Blocks 1 and 3 automatically; the assistant curates Block 2 in 10 minutes.
- **10x-version:** the AI daily operator (doc 08) compiles all three blocks and pushes them to the CEO Telegram bot at 8 AM, formatted under 4096 chars, alongside the existing daily brief (`server/skills/dailyBrief.ts`).

---

## Part 2 — Weekly CEO Review (Fridays, 45 minutes)

**Purpose:** the dashboard runs the days; the review runs the business. Same 8 sections every week so trends are comparable. AI/assistant pre-fills sections 1–6; Pankhury's thinking happens only in 7–8.

### The format (one page, same order weekly)

**1. Scoreboard vs target**
- Revenue closed this week / month-to-date / vs 30-day target
- Cash collected this week vs receivables plan
- Pipeline value now vs last Friday (with the delta explained: what entered, moved, died)

**2. Pipeline movement (the story of the week)**
- Won: who, ₹, source, days-to-close
- Lost: who, ₹, reason — *one honest line each, no euphemisms*
- Advanced: qualified→proposal, proposal→negotiation
- Stalled: anything unmoved for 14+ days with its unblock plan

**3. Lead flow & source quality**
- New leads by source; A/B-tier percentage per source
- The trailing-4-week trend: which source is producing A-tier leads, which is producing noise

**4. Receivables health**
- Total outstanding, aging buckets (current / 1–7 / 8–21 / 21+)
- Escalations needed from Pankhury this week

**5. Follow-up discipline audit (system health)**
- % of due follow-ups actually executed this week
- Leads with blank Next Action Date found (target: zero)
- Average first-response time on new leads

**6. Venue & partner notes**
- Holds expiring next week; partnership conversations in motion

**7. Three decisions needed from Pankhury** *(pre-drafted by AI with a recommendation each — Pankhury decides, never researches)*
- e.g. "Drop [portal] as a source? 11 leads, zero A-tier, 4 hours spent — recommend drop."

**8. Next week's three sales priorities**
- Written by Pankhury in one minute, at the end, while context is hot. These become Monday's Block 2 header.

### Review SOP
1. Thursday EOD: AI/assistant compiles sections 1–6 from the workbook into the review doc (one doc per week, dated, same template).
2. Friday: Pankhury reads 1–6 (10 min), interrogates anything surprising (15 min), decides section 7 (10 min), writes section 8 (5 min).
3. Assistant converts decisions into sheet updates and Next Actions before Monday.

## QC checklist
- [ ] Dashboard numbers reconcile with the `Leads`/`Receivables` tabs (spot-check 2 numbers daily)
- [ ] Block 2 has ≤10 items — if more, tiering is broken or volume needs a second assistant
- [ ] Lost reasons are specific ("chose competitor at ₹18L less") not vague ("budget issues")
- [ ] Weekly review sections 1–6 arrive pre-filled — Pankhury never compiles
- [ ] Every section-7 decision gets executed as sheet changes by Monday

## Weaknesses & risks
- **Dashboard theatre:** numbers reviewed but not acted on. The routine (doc 09) exists to force action; if Block 2 items roll over 3 days running, that's a red flag the review must catch (section 5).
- **Formula rot:** someone inserts a column and the SUMIFS silently break. Protect the Dashboard tab; only formulas live there.
- **Vanity pipeline:** dead deals left in Negotiation inflate pipeline value. The 14-day stall rule and honest Lost-marking keep the number real.
- **Single-workbook fragility:** weekly backup copy (File → Make a copy, dated) until the Supabase mirror (10x) exists.
