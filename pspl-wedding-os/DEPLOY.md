# PSPL Wedding OS — Deployment Guide

## Prerequisites
- MongoDB Atlas free cluster (M0) — get at cloud.mongodb.com
- Railway or Render account (free tier works)
- Your Emergent LLM Key (from app.emergent.sh settings)

---

## Step 1 — MongoDB Atlas Setup (5 min)

1. Go to cloud.mongodb.com → Create free cluster (M0)
2. Create a database user (remember username + password)
3. Whitelist all IPs: Network Access → Add IP → 0.0.0.0/0
4. Get connection string: Clusters → Connect → Drivers → copy the URL
   Looks like: `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/`
5. Set DB_NAME = `pspl_wedding_os`

---

## Step 2 — Generate JWT Secret

Run this to get a secure random secret:
```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```
Copy the output — this is your JWT_SECRET.

---

## Option A: Deploy to Railway (Recommended — 10 min)

1. Go to railway.app → New Project → Deploy from GitHub repo
2. Select this repo, set Root Directory to `pspl-wedding-os`
3. Add environment variables:
   ```
   JWT_SECRET=<your-generated-secret>
   MONGO_URL=<your-atlas-connection-string>
   DB_NAME=pspl_wedding_os
   EMERGENT_LLM_KEY=<from-emergent-settings>
   CORS_ORIGINS=https://<your-railway-domain>
   ```
4. Railway auto-detects Dockerfile and deploys
5. Once live, copy the Railway URL (e.g. https://pspl-wedding-os-prod.up.railway.app)
6. Add to env: `CORS_ORIGINS=https://pspl-wedding-os-prod.up.railway.app`
7. Redeploy

**Total cost: ~$5/month on Railway Starter**

---

## Option B: Deploy to Render (Free)

Backend:
1. Render.com → New Web Service → Connect repo
2. Root directory: `pspl-wedding-os/backend`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn server:app --host 0.0.0.0 --port $PORT`
5. Add same env vars as above

Frontend (static site):
1. Render → New Static Site
2. Root: `pspl-wedding-os/frontend`
3. Build: `npm install && npm run build`
4. Publish dir: `build`
5. Add env var: `REACT_APP_BACKEND_URL=https://<your-backend>.onrender.com`

**Total cost: Free (with sleep on inactivity)**

---

## Step 3 — First Login

Navigate to your deployed URL. Register with:
- Email: admin@pspl.com
- Password: (choose something secure, 8+ chars)

---

## Step 4 — Import Your Guests

### From Excel (SHRONIT_RSVP.xlsx / AAYUSHI_RSVP.xlsx):
```bash
pip install openpyxl
python convert_rsvp_excel.py SHRONIT_RSVP.xlsx shronit_guests.csv bride
python convert_rsvp_excel.py AAYUSHI_RSVP.xlsx aayushi_guests.csv groom
```

Then in the app: Dashboard → Import Guests → upload the CSV files.

### CSV column format expected:
```
Name, Phone, Email, Family Side, VIP Level, Guest Count, RSVP Status, Notes
```

---

## Backup (run every 30 min during the event):
```bash
mongodump --uri="<your-atlas-url>" --db=pspl_wedding_os --out=backup_$(date +%Y%m%d_%H%M)
```
