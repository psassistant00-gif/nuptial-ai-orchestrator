# Private pilot: deployment and first-wedding onboarding

Goal: one private staging environment, then one real PSPL wedding, with the couple and guests using their own links. **Nothing here has been done.** Every step marked **[APPROVAL]** needs the founder. No production database is touched until step 9.

## A. Staging environment (reversible, small cost)
1. Create a *new, non-production* Supabase project on the **free plan** (approved in principle; still needs your access). App host: decide using `docs/INFRASTRUCTURE_OPTIONS.md` (existing Hostinger VPS first if the audit passes; Railway Free otherwise; **no paid plan without your confirmation**). Do not reuse the production database.
2. Supabase → Auth settings: turn **off** public sign-ups; set the magic-link/OTP expiry to the maximum (so a link sent in the morning still works in the evening); Site URL = the Railway URL.
3. Supabase → SQL editor (or `psql`): apply `migrations/0001` … `0009` **in order, once each**. Then run the check at the bottom of this file; it must return no rows.
4. Supabase → Storage: create a **private** bucket named `guest-photos`. Set `GE_PHOTO_BUCKET=guest-photos`.
5. Supabase → Auth → Users: create the planner accounts and set each `app_metadata.role` (`admin` / `wedding_planner_executive`).
6. Railway variables (names only; set the values yourself):
   `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `ALLOWED_EMAILS`, `ADMIN_EMAILS`, `ENABLE_GUEST_EXPERIENCE=true`, `ENABLE_COUPLE_PORTAL=true`, `VITE_ENABLE_GUEST_EXPERIENCE=true`, `VITE_ENABLE_COUPLE_PORTAL=true`, `PUBLIC_BASE_URL=https://<railway-url>`, `GE_SIGNING_SECRET=<random 32+ chars>`, `GE_PHOTO_BUCKET=guest-photos`, `NODE_ENV=production`. Leave `LOCAL_PREVIEW_AUTH` unset. `VITE_*` values are baked in at build time: change them, then redeploy.
7. Deploy. Check `/api/health` is 200 and the server log says `[guest-experience] mounted`.
8. Run the journey on **synthetic** data against staging by hand using the checklist in `docs/EXECUTION_LOG.md` (the automated script uses a fake auth server and cannot target real Supabase). Also confirm on real Supabase: the couple link works once, a second open says "expired", an anon-key REST call to any `pspl_*` table returns nothing (RLS), a guest link works on a real phone over mobile data.
9. **[APPROVAL: production]** Only after 8 passes: repeat A on production infrastructure. Back up first.

## B. Onboarding the first real PSPL wedding (planner steps)
1. Planner signs in → **Workspace** → **Create Wedding** (name, couple, date, venue).
2. Add the events (Workspace/Dashboard event form) and the payment schedule (budget tools). The couple sees what you enter; internal notes are never shown to them.
3. **Guest Experience** page → *Couple access* → enter the couple's name and the email they will use → **Create sign-in link** → copy the message → send it yourself on WhatsApp to the couple only. Link works once; create a new one if needed.
4. Couple opens it on their phone: they see itinerary, guests, payments. They add their guest list. (You can also add guests in the Workspace.)
5. When the guest list is ready: **Guest Experience** → *Create links for N guests without one* → send each guest their message (the page gives a WhatsApp link per guest). The system sends **nothing** by itself.
6. Watch the reply table update (refreshes every few seconds). Chase "Sent, not opened". Use *Announcement* for news; *Revoke* for a link that was forwarded.
7. Before the event: fill travel/pickup from guest submissions; after the event: delete guest personal data per the retention rule you set (not yet automated).

## Demo wedding (synthetic, staging only)
`GE_SEED_DEMO=true` with `NODE_ENV` not production seeds "The Aditi & Rohan Celebration" (Udaipur, 12-15 Feb 2027): 7 events with venues and dress codes, 30 guests across bride/groom/common sides and 18 cities, mixed RSVP states, rooms, travel and pickups, announcements, a 5-line client payment schedule totalling INR 1 crore, and internal vendor costs/margin that couples must never see. Idempotent. The couple is **not** linked: use Guest Experience, Couple access, with an email you control. The seed refuses to run when `NODE_ENV=production`, so run it once from a shell against the staging `DATABASE_URL`, not from the production-mode server.

## C. Before the first real guest (founder decisions; 1, 2, 3 approved on 2026-11-25, 4 and 5 open)
1. Enable couple login (changes the "internal only" rule in CLAUDE.md).
2. Guest self-RSVP: applied immediately (today) or staged for planner approval.
3. Do couples see vendor-cost budgets (today they see only the payment schedule)?
4. Retention period for guest data, and a privacy notice reviewed by counsel.
5. Pilot terms and pricing (see `docs/COMMERCIAL_PILOT.md`).

## Check: schema complete (run after the migrations; must return no rows)
```sql
SELECT t FROM unnest(ARRAY['pspl_users','pspl_weddings','pspl_guests','pspl_events','pspl_payment_schedule',
  'pspl_budgets','pspl_ge_guest_access','pspl_ge_travel']) t
WHERE NOT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='public' AND tablename=t)
UNION ALL
SELECT 'pspl_guests.'||c FROM unnest(ARRAY['family_side','city','vip_flag','room_required','room_allocated','pickup_required','arrival_status']) c
WHERE NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='pspl_guests' AND column_name=c)
UNION ALL
SELECT 'RLS off: '||relname FROM pg_class WHERE relnamespace='public'::regnamespace AND relkind='r' AND relname LIKE 'pspl\_%' AND NOT relrowsecurity;
```

## If the production database already exists
Do not run 0001-0005 again blindly. Run the check above first; apply only what it reports missing. 0006-0009 are idempotent. Never run `db:push`.

## Rollback
Staging: delete the Railway service and Supabase project. Production: set `ENABLE_GUEST_EXPERIENCE=false` and `ENABLE_COUPLE_PORTAL=false` (routes unmount; staff app is unchanged); migrations are additive, per-file rollback notes are in each file.
