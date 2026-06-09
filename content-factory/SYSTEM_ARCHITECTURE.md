# PSPL Content Production System — Architecture

**Version:** 1.0  
**Date:** June 2026  
**Owner:** PSPL Media Operations

---

## The Problem This Solves

The PSPL Media Operating System has a complete strategy layer: calendar, brand voice, content pillars, posting cadence, PR targets. The bottleneck is the gap between **calendar row** and **publish-ready asset**. A human was required to translate every brief into copy, then into a visual, then into a scheduled post. This system removes that human from the translation loop entirely.

---

## System Overview

```
Google Sheets (MOS Calendar)
         │
         ▼
  [GitHub Action @ 6am IST]
         │
         ▼
  calendar_reader.py
  → Reads today's row
  → Returns DayBrief object
         │
         ▼
  content_factory.py (Orchestrator)
  → Detects active platforms
  → Calls asset generators in parallel
         │
    ┌────┴────┬──────────┬──────────┬──────┐
    ▼         ▼          ▼          ▼      ▼
  PSPL IG   PS IG    LinkedIn  Pinterest   PR
    │         │          │          │      │
    ▼         ▼          ▼          ▼      ▼
 Claude    Claude     Claude     Claude  Claude
 (Opus)   (Opus)     (Opus)     (Opus)  (Opus)
    │         │                    │
    ▼         ▼                    ▼
Higgsfield  Canva MCP          Canva MCP
 prompt     (visuals)          (pin visuals)
    │
    ▼
  output/{date}/
  ├── PSPL_Instagram/assets.json
  ├── PS_Instagram/assets.json
  ├── PS_LinkedIn/assets.json
  ├── Pinterest/assets.json
  ├── PR/assets.json
  ├── Production/production_briefs.json
  ├── publishing_package.json
  └── DAILY_BRIEF.md
```

---

## Tool Assignment

| Task | Tool | Why |
|------|------|-----|
| Read calendar | Google Sheets API (gspread) | Source of truth stays in Google Sheets — no duplication |
| All text generation | Claude Opus (claude-opus-4-8) | Highest quality for brand-critical copy |
| Reel scripts (PSPL) | Claude → Higgsfield prompt | Cinematic brief → Higgsfield generation |
| Reel scripts (PS) | Claude | Pankhury's voice is text-first |
| Carousel copy | Claude | Multi-slide structured output |
| LinkedIn posts | Claude | Hook-body-ending structure |
| Pinterest SEO copy | Claude | SEO-optimised title/description |
| PR pitch emails | Claude | Subject + body + angle |
| Visual templates | Canva MCP | Brand templates already exist in Canva |
| Scheduling | Buffer | Publishing packages output Buffer-ready JSON |
| Automation trigger | GitHub Actions | Daily cron + manual override |
| Orchestration | Claude Code (this system) | Reads calendar, runs generators, writes files |

---

## Folder Structure

```
content-factory/
├── content_factory.py          ← Main orchestrator. Run this.
├── calendar_reader.py          ← Google Sheets reader
├── canva_manager.py            ← Canva MCP integration
├── requirements.txt
├── brand_context/
│   ├── pspl_voice.json         ← PSPL brand voice rules (distilled from Brand OS)
│   └── ps_voice.json           ← PS brand voice rules (distilled from Brand Kit)
├── schemas/
│   └── daily_package.json      ← JSON schema for all output
├── asset_generators/
│   ├── reel_script.py          ← PSPL + PS reel scripts
│   ├── carousel_copy.py        ← Carousel slide copy
│   ├── caption_generator.py    ← Instagram captions + hashtags
│   ├── linkedin_post.py        ← PS LinkedIn posts
│   ├── pinterest_pin.py        ← Pinterest SEO pin copy
│   ├── pr_pitch.py             ← PR pitch emails
│   ├── higgsfield_prompt.py    ← Higgsfield video generation prompts
│   └── _base.py                ← Shared Claude client
└── output/
    └── {YYYY-MM-DD}/
        ├── PSPL_Instagram/
        ├── PS_Instagram/
        ├── PS_LinkedIn/
        ├── Pinterest/
        ├── PR/
        ├── Production/         ← Higgsfield + Canva briefs
        ├── publishing_package.json
        └── DAILY_BRIEF.md      ← Human-readable summary

.github/workflows/
└── daily_content_factory.yml   ← Runs at 6:00 AM IST Mon–Sat
```

---

## Manual Bottleneck Audit

| Step | Was Manual | Now Automated | Remaining Human Touch |
|------|-----------|---------------|----------------------|
| Read today's calendar row | Yes | ✅ calendar_reader.py | None |
| Detect what platforms are active | Yes | ✅ DayBrief.active_platforms | None |
| Write Instagram caption | Yes | ✅ caption_generator.py | Review + approve |
| Write reel script | Yes | ✅ reel_script.py | Record the reel |
| Write LinkedIn hook + post | Yes | ✅ linkedin_post.py | Review + approve |
| Write Pinterest pin copy | Yes | ✅ pinterest_pin.py | None |
| Draft PR pitch email | Yes | ✅ pr_pitch.py | Send decision |
| Generate Higgsfield prompt | Yes | ✅ higgsfield_prompt.py | Run in Higgsfield |
| Create Canva visuals | Yes | ✅ canva_manager.py (MCP) | Select final variant |
| Assemble hashtag set | Yes | ✅ Generated per post | None |
| Build CTA variations | Yes | ✅ 3 options per post | None |
| Build Buffer scheduling package | Yes | ✅ publishing_package.json | Upload media + schedule |

---

## Setup Instructions

### 1. Required Secrets (GitHub → Settings → Secrets)

```
ANTHROPIC_API_KEY          → Your Anthropic API key
GOOGLE_SERVICE_ACCOUNT_JSON → Service account JSON with Sheets + Drive read access
```

### 2. Google Sheets Access
- Share `PSPL_90Day_Media_Operating_System` (ID: `1wwGZ8nfib_nAI3BFBd102Yp9jPOwiRroyGSuVjbKC6I`) with your service account email
- Service account needs: Viewer role

### 3. Local Development

```bash
cd content-factory
pip install -r requirements.txt

# Set environment variables
export ANTHROPIC_API_KEY=sk-ant-...
export GOOGLE_SERVICE_ACCOUNT_JSON=/path/to/gsa.json

# Preview today's brief (no API calls)
python content_factory.py --preview

# Run for today
python content_factory.py

# Run for specific date
python content_factory.py --date 2026-06-09

# Run for single platform
python content_factory.py --platform ps_linkedin

# Run full week
python content_factory.py --week "Week 2"
```

### 4. Canva Setup
- In Canva, ensure PSPL brand templates exist for:
  - Reel cover (1080×1920)
  - Carousel post (1080×1080)
  - Pinterest pin (1000×1500)
- Name templates with "PSPL" prefix for search matching

---

## Today's Output: June 9, 2026 (Example)

**Week 2 · We Don't Decorate. We Design.**

| Platform | Brief | Asset Generated |
|----------|-------|----------------|
| PSPL Instagram | Detail reel: table setting construction. 30 seconds. | Reel script + Higgsfield prompt + caption + hashtags |
| Pinterest | Batch 2 pins — Board: Cinematic Wedding Inspiration | 2 SEO-optimised pin copies + Canva brief |
| PR | Draft pitch email for 1 target | Subject line + full pitch body + angle selection |

---

## Extending the System

### Add a new platform
1. Add column detection in `calendar_reader.py`
2. Create `asset_generators/new_platform.py`
3. Add `process_new_platform()` in `content_factory.py`
4. Add to publishing package builder

### Add YouTube script generation
- Uncomment YouTube section in `content_factory.py` (Month 3 activation)
- YouTube scripts already partially handled by PR pitch generator (angle research)

### Connect Buffer API directly
- Replace `buffer_ready: false` flag in publishing_package.json
- Add `buffer_publisher.py` that calls Buffer API with completed packages
- Trigger after media file upload confirmation

---

## Architecture Principles

1. **Calendar is the single source of truth.** Nothing is generated that isn't in the calendar.
2. **Brand voice is embedded, not prompted on every run.** Voice JSON files are loaded per brand on every call.
3. **Assets are fail-safe.** If Canva MCP fails, manual instructions are written instead. If Google Sheets is unavailable, fail loudly.
4. **Output is human-reviewable.** DAILY_BRIEF.md gives Pankhury a one-page view of what was generated. Review takes 2 minutes.
5. **Higgsfield and Buffer are output targets, not integration points.** Their prompts/packages are generated — humans execute the upload.
6. **One command runs the whole day.** `python content_factory.py`
