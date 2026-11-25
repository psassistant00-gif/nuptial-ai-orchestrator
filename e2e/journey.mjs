/**
 * Acceptance journey (synthetic data only), driven through real browsers:
 *   planner creates wedding -> invites couple -> couple signs in (mobile) -> manages guests/sees itinerary+payments
 *   -> planner issues a guest link -> guest RSVPs (mobile) -> planner and couple see the update.
 * Plus the security checks a browser can make. Run with the stack from e2e/stack.sh up.
 *   node e2e/journey.mjs        (env: E2E_BASE, E2E_PG for the psql seeding step)
 * Auth here is the fake GoTrue in e2e/fakeSupabase.ts, NOT a real Supabase project.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const BASE = process.env.E2E_BASE || "http://127.0.0.1:5051";
const PG = (process.env.E2E_PG || "-h /tmp -p 54329 -U postgres -d nuptial_test").split(" ");
const SHOTS = process.env.E2E_SHOTS || "/tmp/e2e-shots";
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
let step = 0;
async function check(name, fn) {
  step += 1;
  try { await fn(); results.push({ n: step, name, ok: true }); console.log(`  ok   ${String(step).padStart(2)}  ${name}`); }
  catch (e) { results.push({ n: step, name, ok: false, err: String(e.message || e).split("\n")[0] }); console.log(`  FAIL ${String(step).padStart(2)}  ${name}\n        ${String(e.message || e).split("\n")[0]}`); throw e; }
}
const eq = (a, b, what) => { if (a !== b) throw new Error(`${what}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); };
const psql = (sql) => execFileSync("psql", [...PG, "-At", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
const text = (loc) => loc.innerText().then((s) => s.replace(/\s+/g, " ").trim());

const run = `${Date.now().toString(36)}`;
const COUPLE_EMAIL = `aditi.${run}@example.test`;
const WEDDING_TITLE = `Rao–Mehta Wedding ${run}`;

const browser = await chromium.launch();
const desktop = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const phone = (extra = {}) => browser.newContext({ ...devices["iPhone 13"], ...extra });
const consoleErrors = [];
const watch = (page, who) => page.on("pageerror", (e) => consoleErrors.push(`${who}: ${e.message}`));

let weddingId, inviteUrl, guestUrl;
let failed = false;
try {
  // ── 1. Planner (desktop): sign in, create wedding ───────────────────────────
  const planner = await desktop.newPage(); watch(planner, "planner");
  await check("planner signs in with email + password", async () => {
    await planner.goto(`${BASE}/login`);
    await planner.getByTestId("input-email").fill("planner@pspl.test");
    await planner.getByTestId("input-password").fill("planner-pass-1");
    await planner.locator("button[type=submit]").click();
    await planner.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 });
  });

  await check("planner creates a wedding in the workspace", async () => {
    await planner.goto(`${BASE}/workspace`);
    await planner.getByRole("button", { name: "Create Wedding" }).first().click();
    await planner.locator("#wedding-title").fill(WEDDING_TITLE);
    await planner.locator("#couple-name").fill("Aditi & Rohan");
    await planner.locator("#event-date").fill("2027-02-12");
    await planner.locator("#venue").fill("Udaipur City Palace (synthetic)");
    await planner.getByRole("button", { name: "Create and Open Workspace" }).click();
    await planner.getByText(WEDDING_TITLE).first().waitFor({ timeout: 10000 });
    weddingId = psql(`select id from pspl_weddings where title='${WEDDING_TITLE.replace(/'/g, "''")}'`);
    if (!weddingId) throw new Error("wedding row not found in Postgres");
  });

  await check("wedding is persisted in Postgres (not memory)", async () => {
    eq(psql(`select count(*) from pspl_weddings where id=${weddingId}`), "1", "weddings row");
  });

  // Itinerary + payment schedule, created through the planner's authenticated API (the screens that
  // wrap these endpoints are not part of this journey's UI checks).
  await check("planner adds events and a payment schedule via the staff API", async () => {
    const out = await planner.evaluate(async (wid) => {
      const raw = Object.keys(localStorage).map((k) => localStorage.getItem(k)).find((v) => v && v.includes("access_token"));
      const h = { Authorization: `Bearer ${JSON.parse(raw).access_token}`, "Content-Type": "application/json" };
      const post = async (u, b) => { const r = await fetch(u, { method: "POST", headers: h, body: JSON.stringify(b) }); return [r.status, r.status >= 400 ? await r.text() : ""]; };
      const res = [];
      for (const e of [["Haldi", 1, "10:00", "13:00", 40], ["Sangeet", 2, "19:00", "23:00", 120], ["Wedding Ceremony", 3, "11:00", "15:00", 150]])
        res.push(await post(`/api/weddings/${wid}/events`, { name: e[0], day: e[1], startTime: e[2], endTime: e[3], expectedGuests: e[4], status: "planned" }));
      res.push(await post("/api/payment-schedule", { weddingId: Number(wid), type: "advance", description: "Booking advance", amount: 100000, paidAmount: 100000, dueDate: "2026-12-01", status: "paid" }));
      res.push(await post("/api/payment-schedule", { weddingId: Number(wid), type: "milestone", description: "Second instalment", amount: 250000, paidAmount: 50000, dueDate: "2027-01-10", status: "partial" }));
      return res;
    }, weddingId);
    const bad = out.filter(([c]) => c >= 300);
    if (bad.length) throw new Error(`staff API rejected ${bad.length} of ${out.length}: ${bad[0][0]} ${bad[0][1].slice(0, 160)}`);
    eq(psql(`select count(*) from pspl_events where wedding_id=${weddingId}`), "3", "events in db");
    eq(psql(`select count(*) from pspl_payment_schedule where wedding_id=${weddingId}`), "2", "schedule rows in db");
  });

  // ── 2. Planner invites the couple ───────────────────────────────────────────
  await check("planner creates a couple sign-in link (no email sent)", async () => {
    await planner.goto(`${BASE}/workspace/guest-experience`);
    await planner.locator("#ge-wedding").selectOption(String(weddingId));
    await planner.locator("#c-name").fill("Aditi Rao");
    await planner.locator("#c-email").fill(COUPLE_EMAIL);
    await planner.getByTestId("invite-couple").click();
    await planner.getByTestId("invite-result").waitFor({ timeout: 10000 });
    const msg = await planner.getByTestId("invite-text").inputValue();
    inviteUrl = msg.match(/https?:\/\/\S+/)[0];
    if (!inviteUrl.includes("/couple?token_hash=")) throw new Error(`unexpected link ${inviteUrl}`);
    await shot(planner, "01-planner-invite");
  });
  await check("couple profile is linked to the wedding in the database", async () => {
    eq(psql(`select count(*) from pspl_weddings w join pspl_users u on u.id=w.client_id where w.id=${weddingId} and u.email='${COUPLE_EMAIL}' and u.role='client'`), "1", "linked couple");
  });

  // ── 3. Couple (phone): opens link, signs in ─────────────────────────────────
  const coupleCtx = await phone();
  const couple = await coupleCtx.newPage(); watch(couple, "couple");
  await check("couple opens the link on a phone and lands in their wedding space", async () => {
    await couple.goto(inviteUrl);
    await couple.getByTestId("couple-title").waitFor({ timeout: 15000 });
    eq(await text(couple.getByTestId("couple-title")), "Aditi & Rohan", "couple title");
    if (couple.url().includes("token_hash")) throw new Error("token still in address bar");
    await shot(couple, "02-couple-overview-mobile");
  });
  await check("sign-in link is single-use", async () => {
    const other = await (await phone()).newPage();
    await other.goto(inviteUrl);
    await other.getByTestId("couple-gate-message").waitFor({ timeout: 10000 });
    if (!/expired|already used/i.test(await text(other.getByTestId("couple-gate-message")))) throw new Error("expected expired-link message");
    await other.context().close();
  });
  await check("couple sees itinerary in day order", async () => {
    await couple.getByTestId("tab-itinerary").click();
    await couple.getByTestId("itinerary-event").first().waitFor();
    const names = await couple.getByTestId("itinerary-event").allInnerTexts();
    eq(names.map((n) => n.split("\n").join(" ").replace(/\s+/g, " ")).filter((n) => /Haldi|Sangeet|Wedding Ceremony/.test(n)).length, 3, "events shown");
    if (!(names[0].includes("Haldi") && names[2].includes("Wedding Ceremony"))) throw new Error("events out of order");
  });
  await check("couple sees payments: total, paid, outstanding", async () => {
    await couple.getByTestId("tab-payments").click();
    await couple.getByTestId("payment-row").first().waitFor();
    const body = await text(couple.locator("main"));
    for (const needle of ["₹3,50,000", "₹1,50,000", "₹2,00,000"]) if (!body.includes(needle)) throw new Error(`missing ${needle}`);
    await shot(couple, "03-couple-payments-mobile");
  });

  await check("couple adds three guests and sets a reply", async () => {
    await couple.getByTestId("tab-guests").click();
    for (const [name, size, side] of [["Meera Kapoor", "2", "bride"], ["Vikram Mehta", "4", "groom"], ["Isha Rao", "1", "bride"]]) {
      await couple.locator("#g-name").fill(name);
      await couple.locator("#g-size").fill(size);
      await couple.locator("#g-side").selectOption(side);
      await couple.getByTestId("add-guest").click();
      await couple.getByText(name).first().waitFor({ timeout: 8000 });
    }
    eq(await couple.getByTestId("guest-row").count(), 3, "guest rows");
    await couple.getByLabel("Reply for Isha Rao").selectOption("declined");
    await couple.getByLabel("Remove Vikram Mehta").click();
    await couple.getByRole("button", { name: "Yes, remove" }).click();
    await couple.getByText("Vikram Mehta").waitFor({ state: "detached", timeout: 8000 });
    await shot(couple, "04-couple-guests-mobile");
  });
  await check("couple's guest data is persisted in Postgres", async () => {
    eq(psql(`select count(*) from pspl_guests where wedding_id=${weddingId}`), "2", "guest rows in db");
    eq(psql(`select rsvp_status from pspl_guests where wedding_id=${weddingId} and name='Isha Rao'`), "declined", "isha rsvp");
  });
  await check("couple returns later and picks up where they left off (reload keeps session + data)", async () => {
    await couple.goto(`${BASE}/couple`);
    await couple.getByTestId("couple-title").waitFor({ timeout: 15000 });
    await couple.getByTestId("tab-guests").click();
    await couple.getByText("Meera Kapoor").waitFor();
    eq(await couple.getByTestId("guest-row").count(), 2, "guest rows after reload");
  });

  // ── 4. Planner sees the couple's guests, issues a guest link ────────────────
  await check("planner sees the couple's guests and creates Meera's personal link", async () => {
    await planner.goto(`${BASE}/workspace/guest-experience`);
    await planner.locator("#ge-wedding").selectOption(String(weddingId));
    await planner.getByTestId("ge-guest-row").first().waitFor({ timeout: 10000 });
    eq(await planner.getByTestId("ge-guest-row").count(), 2, "planner guest rows");
    await planner.getByTestId("ge-guest-row").filter({ hasText: "Meera Kapoor" }).getByTestId("make-link").click();
    await planner.getByTestId("issued-url").first().waitFor();
    guestUrl = (await text(planner.getByTestId("issued-url").first())).trim();
    if (!/\/g\/[A-Za-z0-9_-]{20,}$/.test(guestUrl)) throw new Error(`bad guest url ${guestUrl}`);
    await shot(planner, "05-planner-guest-links");
  });

  // ── 5. Guest (phone): RSVP ──────────────────────────────────────────────────
  const guestCtx = await phone();
  const guest = await guestCtx.newPage(); watch(guest, "guest");
  await check("guest opens personal link on a phone (no login, no app)", async () => {
    await guest.goto(guestUrl);
    await guest.getByTestId("guest-title").waitFor({ timeout: 15000 });
    eq(await text(guest.getByTestId("guest-title")), "Aditi & Rohan", "guest title");
    await guest.getByTestId("home-reply-cta").waitFor();
    await shot(guest, "06-guest-home-mobile");
  });
  await check("guest accepts for 2 people and picks events", async () => {
    await guest.getByTestId("home-reply-cta").click();
    await guest.getByTestId("rsvp-yes").click();
    await guest.getByTestId("rsvp-size").fill("2");
    await guest.getByLabel("Any dietary needs?").fill("Jain");
    await guest.getByLabel(/Haldi/).uncheck();
    await shot(guest, "07-guest-rsvp-mobile");
    await guest.getByTestId("rsvp-submit").click();
    await guest.getByTestId("rsvp-done").waitFor({ timeout: 10000 });
  });
  await check("guest's RSVP is stored in Postgres", async () => {
    eq(psql(`select rsvp_status||'|'||coalesce(family_size,0)||'|'||coalesce(dietary_preferences,'') from pspl_guests where wedding_id=${weddingId} and name='Meera Kapoor'`), "confirmed|2|Jain", "guest row");
    eq(psql(`select count(*) from pspl_guest_events ge join pspl_guests g on g.id=ge.guest_id where g.name='Meera Kapoor' and g.wedding_id=${weddingId} and ge.attending`), "2", "attending events");
  });
  await check("guest sees their journey and gets a concierge answer", async () => {
    await guest.getByTestId("gtab-journey").click();
    await guest.getByTestId("guest-event").first().waitFor();
    eq(await guest.getByTestId("guest-event").count(), 3, "events");
    await guest.getByTestId("gtab-ask").click();
    await guest.getByTestId("ask-input").fill("What time is the sangeet?");
    await guest.getByTestId("ask-submit").click();
    await guest.getByTestId("ask-answer").first().waitFor({ timeout: 10000 });
    if (!/19:00|7/.test(await text(guest.getByTestId("ask-answer").first()))) throw new Error("concierge did not mention the sangeet time");
  });

  // ── 6. Planner and couple see the reply ─────────────────────────────────────
  await check("planner sees Meera's reply and updated totals", async () => {
    await planner.reload();
    await planner.locator("#ge-wedding").selectOption(String(weddingId));
    await planner.getByTestId("ge-guest-row").first().waitFor();
    const row = planner.getByTestId("ge-guest-row").filter({ hasText: "Meera Kapoor" });
    await row.getByTestId("ge-rsvp").filter({ hasText: "confirmed" }).waitFor({ timeout: 10000 });
    eq(await text(planner.getByTestId("sum-confirmed")), "1", "confirmed");
    eq(await text(planner.getByTestId("sum-declined")), "1", "declined");
    await shot(planner, "08-planner-sees-rsvp");
  });
  await check("couple's dashboard reflects the guest's reply", async () => {
    await couple.goto(`${BASE}/couple`);
    await couple.getByTestId("stat-confirmed").waitFor({ timeout: 15000 });
    eq((await text(couple.getByTestId("stat-confirmed"))).startsWith("Guests confirmed 1"), true, "confirmed stat");
    await shot(couple, "09-couple-updated-mobile");
  });

  // ── 7. Security checks ──────────────────────────────────────────────────────
  await check("couple session cannot call staff APIs", async () => {
    const codes = await couple.evaluate(async () => {
      const { data } = await (window.supabase?.auth?.getSession?.() ?? Promise.resolve({ data: {} }));
      const raw = Object.keys(localStorage).map((k) => localStorage.getItem(k)).find((v) => v && v.includes("access_token"));
      const token = data?.session?.access_token || (raw ? JSON.parse(raw).access_token : null);
      const h = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
      const call = async (u, method = "GET", body) => {
        const r = await fetch(u, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
        // an HTML 200 is the SPA fallback for a route that does not exist, never a pass
        return r.headers.get("content-type")?.includes("html") ? `html:${r.status}` : r.status;
      };
      return {
        weddings: await call("/api/weddings"), createUser: await call("/api/users", "POST", { name: "x", email: "x@example.test", role: "admin" }),
        ge: await call("/api/ge/weddings/1/guests"), notes: await call("/api/ai/notes"), invite: await call("/api/couple-invites/1", "POST", { name: "x", email: "x@example.test" }),
        patchWedding: await call("/api/weddings/1", "PATCH", { clientId: 1 }),
      };
    });
    for (const [k, v] of Object.entries(codes)) if (v !== 403) throw new Error(`${k} returned ${v}, expected 403`);
  });
  await check("couple cannot open another wedding", async () => {
    const code = await couple.evaluate(async () => {
      const raw = Object.keys(localStorage).map((k) => localStorage.getItem(k)).find((v) => v && v.includes("access_token"));
      const token = JSON.parse(raw).access_token;
      return (await fetch(`/api/couple/weddings/999999/overview`, { headers: { Authorization: `Bearer ${token}` } })).status;
    });
    eq(code, 404, "foreign wedding");
  });
  await check("a bad or tampered guest link shows the same friendly page", async () => {
    const bad = await (await phone()).newPage();
    for (const u of [guestUrl.slice(0, -3) + "xyz", `${BASE}/g/not-a-real-token-0000000000000000`]) {
      await bad.goto(u);
      await bad.getByTestId("guest-invalid").waitFor({ timeout: 10000 });
    }
    await bad.context().close();
  });
  await check("revoking a guest link stops it working immediately", async () => {
    await planner.getByTestId("ge-guest-row").filter({ hasText: "Meera Kapoor" }).getByRole("button", { name: "Revoke" }).click();
    await planner.getByTestId("ge-guest-row").filter({ hasText: "Meera Kapoor" }).getByText("None").waitFor({ timeout: 8000 });
    await guest.reload();
    await guest.getByTestId("guest-invalid").waitFor({ timeout: 10000 });
  });
  await check("couple sees no internal planner notes anywhere in the page", async () => {
    await couple.goto(`${BASE}/couple`);
    await couple.getByTestId("couple-title").waitFor();
    const html = await couple.content();
    if (/riskNotes|specialHandling|reliabilityNotes|decisionMaker/.test(html)) throw new Error("internal field name in page");
  });

  // ── 8. Desktop layout of couple + mobile layout of planner ──────────────────
  await check("couple portal renders on desktop; planner page renders on a phone", async () => {
    const dctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const dp = await dctx.newPage();
    // reuse the couple's session by copying storage state
    const state = await coupleCtx.storageState();
    await dctx.addCookies(state.cookies);
    await dp.addInitScript((origins) => { for (const o of origins) for (const i of o.localStorage) localStorage.setItem(i.name, i.value); }, state.origins);
    await dp.goto(`${BASE}/couple`);
    await dp.getByTestId("couple-title").waitFor({ timeout: 15000 });
    await shot(dp, "10-couple-desktop");
    await dctx.close();
    const pstate = await desktop.storageState();
    const mctx = await phone({ storageState: pstate });
    const mp = await mctx.newPage();
    await mp.goto(`${BASE}/workspace/guest-experience`);
    await mp.getByTestId("rsvp-summary").waitFor({ timeout: 15000 });
    await shot(mp, "11-planner-mobile");
    await mctx.close();
  });

  await check("no uncaught browser errors during the whole journey", async () => {
    if (consoleErrors.length) throw new Error(consoleErrors.slice(0, 3).join(" | "));
  });
} catch {
  failed = true;
} finally {
  await browser.close();
  const ok = results.filter((r) => r.ok).length;
  console.log(`\n${ok}/${results.length} checks passed${failed ? " (run stopped at first failure)" : ""}. Screenshots: ${SHOTS}`);
  fs.writeFileSync(`${SHOTS}/results.json`, JSON.stringify({ at: new Date().toISOString(), base: BASE, results }, null, 2));
  process.exit(failed ? 1 : 0);
}
