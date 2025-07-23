
# 🧠 Nuptial AI Orchestrator — Team SOP & Launch Wiki

## 🗂️ SYSTEM OVERVIEW
- CRM Dashboard (Leads, Vendors, Tasks, P&L)
- Security Command Center (Admin only)
- Client Portal Beta (access with OTP)

---

## 👥 ROLES & ACCESS
- Admin: Full access + red flag resolution
- Planner: Assigned weddings only
- Client: Document uploads + RSVP + Timeline view

---

## 🚦 DAILY WORKFLOW

### For Admin
- Check Red Flag Center
- Review cold lead alerts in Google Sheet
- Send daily digest via Telegram
- Export any needed reports

### For Planner
- Track leads, guests, vendors
- Update budgets and payments
- Communicate with assigned clients

### For Client
- Login via OTP
- Upload outfits/cards
- View event checklist + RSVP status

---

## 💬 ONBOARDING NEW TEAM
1. Add user via Supabase Auth
2. Assign role via `user_roles` table
3. Add planner to Telegram alert group
4. Share internal training video

---

## 📬 CLIENT ONBOARDING SCRIPT
> "Hi! Your PSPL wedding dashboard is ready. Use OTP 123456 to log in and track your events. You can upload outfits, check RSVP status, and stay connected with your planner."
