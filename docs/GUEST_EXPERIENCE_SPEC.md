# Guest Experience module — implementation spec

Status: built on branch `claude/guest-experience-module`, **off by default** behind
`ENABLE_GUEST_EXPERIENCE`. Not merged.

## Why this exists

Guests at Indian destination weddings now expect one place for the itinerary,
announcements, travel updates, a shared camera and games about the couple. Most
products make guests **download an app first**. This module is a mobile web link
(PWA) instead: the guest taps their personal WhatsApp link and is in.

## Where it sits (PROJECT_CONTEXT.md compliance)

`PROJECT_CONTEXT.md` freezes the architecture for the internal MVP: one app, one
auth model, no new public portals. This module is a deliberate, **reversible
exception**, kept as small as possible:

| Rule | How this module respects it |
| --- | --- |
| One app, one backend, one frontend | Lives in `server/guestExperience/` and `client/src/pages/guest-*`; no new deployable |
| One database | Same `DATABASE_URL`; new tables are prefixed `pspl_ge_` (migration `0006`) |
| One auth model for staff | Planner routes use the existing `requireAuth` + `requirePermission` |
| Client/vendor login frozen | Guests do **not** log in. A personal link carries a revocable token scoped to one guest. It never populates `req.user` |
| No new AI framework | RSVP AI is one service (`rsvpAnalyzer.ts`) using the existing Anthropic client. Concierge is deterministic. Hermes stays the orchestrator |
| Frozen internal MVP unchanged | Flag is off by default, so none of the new routes mount |

To remove it entirely: delete the flag, `server/guestExperience/`, the two client
pages, `shared/guestExperienceSchema.ts`, and drop the `pspl_ge_*` tables.

## Layers

```
Guest (phone, no install)            Planner (existing login)
  /g/:token  PWA                       /workspace/guest-experience
        │                                      │
  /api/g/:token/*  (token auth)        /api/ge/*  (requireAuth + permissions)
        └──────────────┬───────────────────────┘
              server/guestExperience/
   tokens · repo · rsvpAnalyzer · concierge · games · photos · routes
              │                         │
   existing `storage`               pspl_ge_* tables
   (weddings, events, guests,       (access, travel, announcements,
    guest_events)                    posts, photos, games, requests,
                                     rsvp analyses)
```

Guest RSVP and travel writes go **into the existing `pspl_guests` row**
(`rsvpStatus`, `familySize`, `pickupRequired`, `roomRequired`, `arrivalStatus`,
dietary), so the existing Guest Management page and the Hermes bridge see them
with no extra wiring.

## RSVP AI integration

Ported from `pspl-wedding-os/backend/server.py` (FastAPI/Mongo) so it runs inside
this app without a second service:

- Same 8-stage pipeline and same JSON output schema as the original.
- Planner pastes a WhatsApp reply, gets a structured analysis, reviews it, and
  only then applies it to the guest. It never writes on its own.
- The stage is **computed from real data** (`computeRsvpStage`), not trusted from
  the model.
- Uses `claude-haiku-4-5` (per CLAUDE.md, fast ops). With no `ANTHROPIC_API_KEY`
  it falls back to a conservative parser that returns nulls and low confidence
  rather than guessing.
- Reply drafts are **drafts only**. Nothing is sent to a guest from this module
  (client-facing communication is a human validation zone).

## Guest access model

- Token: 32 random bytes, base64url. Only the SHA-256 hash is stored.
- Scope: one guest in one wedding. Expires (default: 10 days after wedding end).
  Revocable by the planner. Regenerating revokes the old link.
- Every guest request re-checks that the guest still exists in the wedding.
- Rate-limited. Guests can never read another guest's travel, room or requests.
- Photos: a guest sees approved photos plus their own pending ones. Others'
  photos need that uploader's public-sharing consent and planner approval.
  Downloads use short-lived HMAC-signed URLs.

## Data model (`pspl_ge_*`)

`guest_access`, `event_details`, `travel`, `announcements`, `announcement_reads`,
`posts`, `photos`, `games`, `game_attempts`, `requests`, `rsvp_analyses`.

Games store correct answers server-side. The client receives questions only;
scoring happens on submit, so answers can't be read from the page.

## Explicitly out of scope (and why)

- Sending WhatsApp/SMS/push. Needs an approval step and the WhatsApp integration
  is not part of this build. The planner gets a `wa.me` link to send manually.
- LLM concierge. Deterministic FAQ from wedding data so it never invents details.
  Hermes is the place to add a smarter one later.
- Multi-tenant SaaS, white-label, billing, builder UI. Frozen by the vision doc.
- Native apps.

## Known limitations

- `pspl_ge_*` tables hold `wedding_id` / `guest_id` without foreign keys to the
  core tables, so the module is testable without them. Existence is enforced in
  the service layer and a deleted guest's link stops working immediately.
- Photo storage is local disk unless a Supabase bucket is configured; local disk
  is not durable on Railway.
