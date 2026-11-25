# Guest data: proposed retention policy (DRAFT, subject to legal review)

Not legal advice. India's Digital Personal Data Protection Act, 2023 and its rules may apply to guest personal data PSPL collects; **counsel must confirm applicability, notice wording, consent, and retention before any real guest data is used.** Synthetic data only until then.

## What is stored (per guest)
Name, phone/email (optional), side, city, dietary preferences, room and pickup needs, travel details (flight/train numbers, times), RSVP replies, link hash and open times, concierge requests, optional photos and posts, planner audit log.

## Proposal
| Data | Keep | Then |
|---|---|---|
| Guest identity, contact, RSVP, dietary, travel, requests | until **90 days after the last wedding day** | hard delete or irreversible anonymisation (keep only counts such as headcount per event) |
| Guest links and tokens | revoked at **wedding end + 7 days**; hash deleted with the guest | none retained |
| Photos and posts | until 90 days after the wedding unless the couple asks earlier deletion | deleted from storage bucket |
| Audit log of RSVP changes | 90 days with the guest data, then anonymised (actor and before/after text removed) | counts only |
| Couple and payment schedule | per PSPL's contract and tax-record duties (counsel to set) | outside this policy |
| Backups containing the above | expire within **30 days** of deletion | documented in BACKUP_ROLLBACK.md |

## Rights handling
Guest or couple asks for access, correction or deletion: planner actions it within a time set by counsel; deletion removes the guest row, links, photos and travel, and is logged without personal content.

## What is not built yet
Automated deletion job; per-wedding export; consent/notice screen on the guest page; a deletion-request intake. Backlog items P0 for the first real wedding. Until built, the planner deletes manually after day 90 (checklist in PILOT_DEPLOYMENT.md section B step 7).

## Founder decisions needed
Confirm 90 days; who is the contact for requests; whether guests see a notice on first open; counsel review.
