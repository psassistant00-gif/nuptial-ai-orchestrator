# PSPL Master Session Extraction — Complete Record
**Session period:** June 2026 (multiple working days)
**Scope:** Content Production System build, agent permissions, company strategy, generated content packages

---

# PART 1 — WHAT WAS BUILT (Code & Systems)

All code lives in the GitHub repo `psassistant00-gif/nuptial-ai-orchestrator`, branch `claude/happy-planck-y5wp55`, **PR #1** (draft): https://github.com/psassistant00-gif/nuptial-ai-orchestrator/pull/1

## 1.1 The Content Factory (`content-factory/`)

**Pipeline:** Google Sheets MOS Calendar → calendar reader → Claude generators → structured output folders → publishing packages.

| File | Purpose |
|---|---|
| `content_factory.py` | Main orchestrator. One command runs the whole day: `python content_factory.py` |
| `calendar_reader.py` | Reads the MOS Google Sheet (ID: `1wwGZ8nfib_nAI3BFBd102Yp9jPOwiRroyGSuVjbKC6I`), returns DayBrief |
| `canva_manager.py` | Canva brand-template search + populate (falls back to manual instructions) |
| `asset_generators/reel_script.py` | PSPL cinematic + PS talking-head reel scripts |
| `asset_generators/caption_generator.py` | Instagram captions + hashtags, both brand voices enforced |
| `asset_generators/carousel_copy.py` | Carousel slide copy (5–10 slides, hook-first) |
| `asset_generators/linkedin_post.py` | PS LinkedIn: hook (<20 words) + body (180–240 words) + question ending |
| `asset_generators/pinterest_pin.py` | SEO pin copy: title, description, alt text, keywords, board-matched |
| `asset_generators/pr_pitch.py` | Public-relations pitch emails: subject + body + angle + target |
| `asset_generators/higgsfield_prompt.py` | Cinematic video prompts for Higgsfield |
| `brand_context/pspl_voice.json` | PSPL voice rules distilled from Brand Kit |
| `brand_context/ps_voice.json` | PS voice rules distilled from Brand Kit |
| `schemas/daily_package.json` | JSON schema for the full daily output package |
| `.github/workflows/daily_content_factory.yml` | Cron: 6:00 AM IST Mon–Sat + manual trigger |

**Output structure per day:**
```
output/{YYYY-MM-DD}/
├── PSPL_Instagram/assets.json
├── PS_Instagram/assets.json
├── PS_LinkedIn/assets.json
├── Pinterest/assets.json
├── PR/assets.json
├── Production/production_briefs.json   (Higgsfield + Canva)
├── publishing_package.json             (Buffer-ready)
└── DAILY_BRIEF.md                      (2-minute human review)
```

## 1.2 Permissioned Agent Framework (`content-factory/agent_permissions/`)

Five permission levels, enforced at runtime:
```
VIEW    → read only, nothing changes
DRAFT   → write to draft folder, nothing sent
SUGGEST → recommend + reasoning, human decides
APPROVE → full plan → WhatsApp approval tap → execute
AUTO    → autonomous, only if: local/internal blast radius, reversible, zero spend
          (violations auto-escalate to APPROVE)
```

- **30 registered actions** across 7 agents: Content, PR (public relations), CEO/Sol, Sales, Hospitality/Guest, Finance, Research
- Full audit log (JSONL) on every action
- `approval_routes.py`: FastAPI routes for the WhatsApp approve/reject webhook
- All external, irreversible actions (send pitch, publish post, message client/guest) require approval — always

## 1.3 Tool Assignment (final architecture)

| Task | Tool |
|---|---|
| All text generation | Claude (Opus-class) |
| Orchestration | Claude Code |
| Calendar source of truth | Google Sheets (MOS) |
| Visuals | Canva (brand templates via MCP) |
| Video generation | Higgsfield (prompts generated; Kling3 pro recommended for cinematic) |
| Scheduling | Buffer (JSON publishing packages) |
| Daily trigger | GitHub Actions cron |
| Approvals | WhatsApp bot → FastAPI webhook |

---

# PART 2 — STRATEGY DECISIONS

## 2.1 The Decision: COMPANY, not practice
Pankhury confirmed PSPL is being built as a **company** — client work is the input to compounding assets, not the end product.

## 2.2 The Five Compounding Assets (decision filter)
Before any action, identify which asset it builds:
1. **Audience asset** — people who trust PS/PSPL
2. **Knowledge asset** — proprietary frameworks, data, research
3. **Software asset** — Nuptial AI, automation systems
4. **Network asset** — vendors, clients, partners, community
5. **Revenue asset** — income streams independent of Pankhury's time

Rules: builds none → it's an expense, don't do it. Builds one → check the 3 time horizons (1 day / 1 year / 10 years — must compound across all three). Builds two+ → prioritize above everything.

## 2.3 The Layer Sequence (critical path — do NOT build all five at once)
1. **Now (0–6 mo):** Authority flywheel — PS LinkedIn + Instagram compounding
2. **6–12 mo:** First knowledge product — "State of Indian Luxury Weddings 2027" report
3. **12–24 mo:** Nuptial AI as licensable software moat + newsletter/community
4. **24–36 mo:** Media network, certification, speaking circuit
5. **Parallel throughout:** AI agents per department — but document workflows first, agent second

## 2.4 The Hidden Layer: Proprietary Data Moat
PSPL's most valuable unreplicable asset — 8 years of UHNI wedding operational data:
vendor performance, guest behavior, cost structures at the top of market, timeline failure modes, UHNI family decision patterns, emotional architecture data. This feeds the report, the software, the speaking authority, and the agents. **Input mechanism not yet built — highest-leverage next build.**

---

# PART 3 — GENERATED CONTENT PACKAGES

## 3.1 June 13 Package (Sat, Week 2 — "We Don't Decorate. We Design.")
Brief: Full wedding feature — minimalist PSPL wedding. "Less is the luxury."

- **3 reel concepts:** Subtraction Reel (30s macro→wide), Architecture Reel (15s drone descent + "When a wedding has nothing to prove."), Detail Stack (4×4s macro shots, silence)
- **3 captions** (Proof / Confidence / Question) — strongest lines: *"The restraint is the statement."* / *"The hardest thing to design is what you leave out."* / *"Most weddings are designed to impress guests. This one was designed to be remembered by the couple."*
- **LinkedIn post** — hook: *"The most expensive wedding I have designed had almost nothing in it."* Client anecdote: "I want to walk in and feel like we got everything right."
- **Founder POV reel script** (4 beats) — closing: *"When a wedding has nothing to prove, you finally notice what's actually there."*
- **WhatsApp story copy** (3 options), CTA ladder (soft/mid/direct), 2 Pinterest pins (Bride Moodboards India)

## 3.2 June 16 Package (Tue, Week 3 — "The Founder Speaks" / Design Intelligence)
Brief: Behind the design — Pankhury explains a design decision in 3 slides.

- **3-slide carousel:** "The client wanted a floral arch. We said no." → "What is this space trying to feel like?" → "The restraint was the design."
- **45-sec reel voiceover script** (full, timed) — closing: *"The restraint was the design."*
- **2 captions** (A editorial / B sharper: "We removed the arch.")
- **Higgsfield prompt** (ready to fire): Kling v3.0, pro mode, 9:16, 10s, sound off — minimalist mandap, golden hour, single marigold garland, negative space dominant. **Blocked: Higgsfield account has 0 credits (free plan).**
- **2 Pinterest pins** (Board: PSPL Weddings — Portfolio)
- **PR pitch ready to send:** Architectural Digest India — subject: *"The Design Decision Nobody Talks About in Indian Weddings"* — angle: design restraint as luxury, architecture not decoration
- Total founder execution time: ~40 minutes

---

# PART 4 — SYSTEM STATUS & GAPS (honest audit)

## Usable today
Only via Claude in-session generation ("Generate today's content package"). The automated pipeline **cannot run yet.**

## Blockers to automation (est. setup: 3–5 days)
1. `ANTHROPIC_API_KEY` not set in GitHub secrets (~20 min)
2. Google service account not created / MOS sheet not shared with it (~30 min)
3. Python env not set up on a runner machine (~10 min)
4. Canva templates not mapped to real template names (~1–2 hrs)
5. WhatsApp approval webhook stubbed, not wired to the real bot (~2–3 hrs)

## Missing capabilities (build order by impact)
1. **Archive image tagging** — captions can't auto-match wedding photos
2. **Buffer API connection** — publishing packages generated but not auto-scheduled
3. **Repurposing engine** — LinkedIn post → reel script → Pinterest pin cross-extraction
4. **PS LinkedIn post history tracker** — no memory; risk of repeated hooks
5. **Performance feedback loop** — nothing learns from what worked
6. **Voice note → reel script pipeline** for Pankhury
7. **Stories generator** (WhatsApp + IG Stories not in calendar or system)
8. **Newsletter/email layer** (media-company requirement)
9. **Proprietary data collection pipeline** (the moat — see 2.4)
10. **YouTube script generator** (Month 3 per MOS)

**One-line status: the brain is built; the nervous system isn't connected yet.**

---

# PART 5 — KEY SOURCE DOCUMENTS (Google Drive)

| Document | Drive ID |
|---|---|
| PSPL_90Day_Media_Operating_System (calendar) | `1wwGZ8nfib_nAI3BFBd102Yp9jPOwiRroyGSuVjbKC6I` |
| PSPL_Brand_Kit_2026 | `1m8u_vbksrJvwuo1fSr5B1IRnDE2slcjyGZkQQTMqsCM` |
| PS_Brand_Kit_Pankhury_Sharma_2026 | `1gwcJ544yAQHkg9J-2W9lTxi1wP5z4b8rtsSquVwQIjo` |
| PSPL_Content_Rollout_Plan_90Day (7 articles + signature lines) | `1V6tdl3Z_sP3LQBTeNIdjh3Ph_RTngnXZgmxNpBCSbJE` |
| PSPL_Brand_OS_Mithika_Handoff_v2 | `1Hr-YpWAARcCRTf80kXaiHQ0KbkYqGpXL0VpvVTNJDog` |

## Brand essentials (memorize)
- **PSPL** = Convert. Editorial, restrained, no exclamation marks, no emojis, no superlatives (stunning/gorgeous/breathtaking/magical banned). 5–8 specific hashtags. Caption = poetic opening → craft body → quiet provocation (never a CTA).
- **PS** = Attract. Face-forward, opinionated, never neutral, ends with a question. 8–12 hashtags. NOT positioned as "wedding planner" — luxury experience designer / hospitality thinker / cultural intelligence expert.
- **Signature owned lines:** "Wedding planning today has become project management along with emotional management." / "AI builds the scaffolding. Humans hold the meaning." / "AI will change how weddings are planned. It will never change why they matter."
- **PR** always means **public relations** in PSPL context.

## 90-day targets (June 1 – Aug 30, 2026)
PS LinkedIn 300+ followers · PSPL IG 15%+ engagement, 1000+ new followers, 5+ UHNI inquiry DMs · Pinterest 5 boards, 120+ pins · PR 5+ pitches, 1+ placement · June "The House Awakens" → July "The Intelligence Layer" → August "The Season Before"

---

# PART 6 — IMMEDIATE NEXT ACTIONS

**For Pankhury (this week):**
1. Execute June 16 package (~40 min — all assets in Part 3.2)
2. Send the AD India pitch
3. Top up Higgsfield credits (Kling3 prompt is ready)
4. Decide: set up the automation credentials (Day 1–5 plan in session) or keep generating in-session

**For the system (next builds, in order):**
1. Wire credentials → first automated 6 AM run
2. Archive image tagging system
3. Buffer API connection
4. Repurposing engine
5. Proprietary data collection pipeline (starts the moat)
