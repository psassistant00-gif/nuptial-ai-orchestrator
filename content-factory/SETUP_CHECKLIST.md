# PSPL Content Factory — Founder Setup Checklist

Everything in the codebase is finished and tested. These are the ONLY steps
that require you (accounts, credentials, money). Total time: ~90 minutes once.

---

## 1. Anthropic API Key — 10 min · REQUIRED
1. Go to https://console.anthropic.com → API Keys → Create Key
2. Add billing (pay-as-you-go; expect roughly $1–3/day of content generation)
3. In GitHub: repo → Settings → Secrets and variables → Actions → New secret
   - Name: `ANTHROPIC_API_KEY` · Value: the key

## 2. Google Service Account — 20 min · REQUIRED
1. https://console.cloud.google.com → create project "pspl-content-factory"
2. Enable **Google Sheets API** and **Google Drive API**
3. IAM & Admin → Service Accounts → Create ("content-factory")
4. Keys tab → Add Key → JSON → download the file
5. Open the MOS spreadsheet → Share → paste the service account email
   (looks like `content-factory@pspl-....iam.gserviceaccount.com`) → Viewer
6. GitHub secret: Name `GOOGLE_SERVICE_ACCOUNT_JSON` · Value: entire JSON file contents

## 3. First Run — 5 min · REQUIRED
GitHub → Actions tab → "PSPL Daily Content Factory" → Run workflow
- Check "preview_only" first to verify the calendar reads correctly
- Then run for real. Output appears as a downloadable artifact + committed folder.
- After this, it runs itself at 6:00 AM IST Mon–Sat.

## 4. Higgsfield Credits — 5 min · for AI video
Account is on the free plan with 0 credits. Top up at higgsfield.ai → Plans.
Generated prompts are in each day's `Production/production_briefs.json`.

## 5. Buffer — 15 min · for one-click scheduling
1. Create Buffer account, connect: @psplweddings (IG), @pankhurysharmapvtltd (IG),
   Pankhury Sharma (LinkedIn), PSPL Weddings (Pinterest)
2. Get access token: https://buffer.com/developers/apps → Create app → copy token
3. GitHub secrets: `BUFFER_ACCESS_TOKEN`, plus the four profile IDs:
   `BUFFER_PROFILE_PSPL_IG`, `BUFFER_PROFILE_PS_IG`,
   `BUFFER_PROFILE_PS_LINKEDIN`, `BUFFER_PROFILE_PSPL_PINTEREST`
   (profile IDs come from Buffer's API: GET /1/profiles.json)
Without this, the system still generates a manual posting checklist — nothing breaks.

## 6. Canva Templates — 30 min once · for auto-visuals
Create (or rename existing) brand templates in Canva with these exact name prefixes:
- "PSPL reel cover luxury" (1080×1920)
- "PSPL carousel editorial" (1080×1080)
- "PSPL single post luxury" (1080×1080)
- "PSPL pinterest pin luxury wedding" (1000×1500)
- "PS founder reel" (1080×1920)
Without this, the system emits manual Canva instructions instead — nothing breaks.

## 7. WhatsApp Approvals — needs your bot credentials · optional for now
The approval webhook code is ready (`agent_permissions/approval_routes.py`).
Wiring it needs the WhatsApp Business API credentials from your existing PSPL bot
(see WHATSAPP_BOT_WEBHOOK_GUIDE.md in the repo root). Until then, approvals
happen via CLI prompt or the `/api/agent/pending` endpoint.

## 8. Ongoing Habits (the compounding part)
- **Weekly, 15 min:** fill one wedding debrief → `python data_moat.py new --code W2026-XXX`
  (10 past weddings from memory = the seed of the 2027 report)
- **Weekly, 10 min:** log post performance → `python post_history.py perf --id N --likes ...`
- **Once, 1 hour:** tag 30 archive images → `python image_library.py add ...`

---

## What is already done (no action needed)
- All 10 asset generators (captions, reels, carousels, LinkedIn, Pinterest,
  PR pitches, Higgsfield prompts, stories, YouTube scripts, newsletter)
- Repurposing engine (1 asset → 3 platforms)
- Post history + duplicate-hook detection
- Image library with tag matching
- Data moat collection pipeline
- Buffer publisher (activates when token is added)
- Permission gate with 30 registered actions + audit log
- GitHub Actions daily cron
- Smoke test suite (all passing): `python test_smoke.py`
