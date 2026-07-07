# 06 — Proposal Follow-Up & Payment Follow-Up Scripts

Two script families for the two moments money is actually decided. WhatsApp-first (that's where Indian wedding clients live); email variants noted where relevant. All sends are human-approved (validation zone); payment links are **never** sent by AI.

---

## Part 1 — Proposal follow-up (P-series)

Cadence: Day 0 / 2 / 5 / 9 / 14 / 21 (doc 03, section C).

**P-1 · Proposal delivery (Day 0) — never send a bare PDF**
> [Name], your proposal is ready — and honestly, the team fought over the [specific element, e.g. "sangeet stage concept"] because we loved it too much. 😄
>
> Three things to look at first: the [design direction] on page [X], the [venue option] we managed to source for your dates, and the investment structure on the last page — built exactly around what you shared.
>
> Read it with the family, and let's speak [day, 2 days out]? I'd love to walk you through the thinking behind it.

**P-2 · Reaction pull (Day 2)**
> [Name], has the family had a moment with the proposal? No rush on decisions — I'm just curious which direction sang to you. Most families fall for one page instantly, and it tells us exactly how to shape everything else. 🤍

**P-3 · New-idea drop (Day 5) — prove the thinking didn't stop at "send"**
> [Name], you've been on my mind — one idea that came after we sent the proposal: [genuine, specific idea — "for your haldi, the courtyard at sunrise instead of the lawn: better light, more intimate, and it frees budget for the sangeet"]. This is how we work: the proposal is a beginning, not a fixed menu. Thoughts?

**P-4 · Founder touch (Day 9 — from Pankhury personally)**
> [Name], Pankhury here. I personally reviewed what we sent you and I stand behind every page — but I'm more interested in what *you* felt. Fifteen minutes this week? If something's not right — budget, direction, anything — I'd rather hear it straight and fix it than have you drift away politely. That's a promise.

**P-5 · Honest crossroads (Day 14)**
> [Name], being straightforward with you, as we'd want to be planning your wedding: we're at a crossroads. [If true:] We've had another enquiry for [dates/venue], and you were first — I'm holding your position until [date]. If the family needs changes to say yes, tell me what they are. If the timing's wrong, that's okay too — I just need to know which it is.

**P-6 · Graceful close (Day 21)**
> [Name], I'll close the active file for now — not the door. 🤍 Everything we designed stays saved for you; if the plans revive, one message brings it all back. Whatever you choose and whoever you choose, I hope the celebration is extraordinary. You know where we are.

**Email variant note (corporate):** P-2/P-5 by email — subject "PSPL proposal — [event]: next step", body under 100 words, ending with a direct question: "What does the committee need from us to shortlist PSPL — references, a revised commercial, a presentation slot?"

---

## Part 2 — Payment follow-up (PAY-series)

Tone ladder: pre-due = concierge · due = clear · overdue = firm-warm · very overdue = businesslike + founder escalation. Always reference the contract milestone; always offer to resend the invoice; **payment links/account details go only from humans**.

**PAY-1 · Pre-due reminder (7 days before) — frame as service, not chase**
> [Name], a quick planning note: the [milestone, e.g. "second instalment — ₹X"] falls due on [date] as per our schedule. I'm sending the invoice today so it reaches your accounts in good time. Meanwhile — [one line of genuine progress: "the mandap samples arrived and they're gorgeous; photos coming Friday"]. 🤍

**PAY-2 · Due today**
> [Name], gentle flag: today's the due date for the [milestone — ₹X]. The invoice is with you from [date]; happy to resend or help with any paperwork your side needs. Once it's in, we release [the concrete thing this payment unlocks: "the venue's final hold" / "production of the decor"] — that's the piece I don't want delayed for your dates.

**PAY-3 · Overdue 3–7 days**
> [Name], following up on the [milestone — ₹X], due [date]. I want to keep everything on schedule for [wedding date] — [specific consequence, honestly stated: "the fabricator needs advance by [date] to guarantee delivery"]. If there's a delay on your side, tell me and we'll plan around it together; what I can't do is let it surprise us both later. When can we expect it?

**PAY-4 · Overdue 8–21 days (businesslike; email + WhatsApp)**
> Dear [Name], the [milestone] of ₹[X], due [date], remains outstanding. As per our agreement dated [date], continued production/bookings are linked to this schedule, and we've now reached the point where [specific item] is paused pending payment. Please confirm transfer by [date, 3 days out], or call me today so we can resolve whatever's in the way. We remain fully committed to [event] — help us stay on track. Regards, [Name], PSPL.

**PAY-5 · Overdue 21+ days — founder escalation (Pankhury personally, usually a call; this is the message version)**
> [Name], Pankhury here — reaching out personally because I don't want anything souring between our families. The ₹[X] milestone is now [N] weeks past due and it's holding [specific work]. If circumstances have changed, I'd rather redesign the payment plan with you than keep sending reminders. Can we speak today or tomorrow? This stays between us and gets solved.

**PAY-6 · Post-event final settlement**
> [Name], hope the family is still floating after [event] — it was an honour. 🤍 Closing our books for your celebration: the final settlement of ₹[X] per the completion terms. Invoice attached; once settled we'll also send the full photo/video handover and vendor warranties. Thank you for trusting PSPL with the biggest day of your lives.

**Corporate payments:** always email, reference PO/invoice numbers, copy accounts, and add: "kindly confirm the invoice is in your payment cycle and the expected release date" — corporate delay is usually process, not intent; the ask is for a *date*, not sympathy.

---

## AI drafting prompt (both series)

> Draft [P-# or PAY-#] for this record. Data: [lead/client row + contract milestones + conversation log]. Rules: fill brackets from data only, output "MISSING: [field]" for gaps; never invent amounts, dates, or consequences; consequences stated must come from the provided contract/production notes; PS voice per tone ladder; under 110 words. Never include payment links or account details. Output message + "Personalisation used:" line.

## QC checklist
- [ ] Amount, milestone, and due date verified against the contract sheet (a wrong amount destroys trust instantly)
- [ ] Stated consequences ("production pauses") are real, not manufactured pressure
- [ ] Tone matches the ladder stage — no PAY-4 tone on a 2-day delay
- [ ] P-5 scarcity used only when factually true
- [ ] No payment link/account detail in any AI-drafted message
- [ ] Human approved before send

## Weaknesses & risks
- **Relationship vs receivables tension:** the same family is your referral engine. The ladder exists so firmness arrives gradually and the founder arrives personally before anything legal.
- **Milestone ambiguity:** vague contracts make PAY-3+ unenforceable. Fix upstream: every contract gets a dated milestone table (System 8, onboarding).
- **Follow-up collision:** proposal chasing and payment chasing must never hit the same client the same day — the daily operator (doc 08) checks for collisions.
- **Festival/muhurat timing:** never send overdue chasers on the family's festival days; the calendar column in the client sheet flags these.
