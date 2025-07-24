# 🔁 Make.com Sync Flow Plan

Use this configuration to sync PSPL Sheets into Sol AI system.

---

## 🧩 Scenario 1: Client Sheet → Sol CRM

### Trigger:
- Google Sheets > New row added or modified

### Actions:
- Format the data
- Use Webhook or Supabase API to update:
    - Leads table
    - Contact assignments
    - Status and conversion probability

---

## 🧩 Scenario 2: Project Sheet → Sol Timeline + Tasks

### Trigger:
- Google Sheets > Scheduled pull (every hour or day)

### Actions:
- Map Deliverables + Dates to Sol event timeline
- If status = overdue, trigger Sol Reminder in Telegram

---

## 🧠 Notes:
- Requires GOOGLE_SERVICE_ACCOUNT_KEY (already active)
- Sheets must be shared with service account
- Sheet tab names must be set: "Clients", "Projects"