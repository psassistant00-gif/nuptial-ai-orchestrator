import { describe, it, expect, beforeAll, vi } from "vitest";
import express from "express";
import request from "supertest";

// Fake Supabase: tokens map to sessions. No network, no real project.
const sessions = vi.hoisted(() => new Map<string, any>());
vi.mock("../lib/supabaseServer", () => ({
  isSupabaseServerConfigured: true,
  supabaseAdmin: {
    auth: {
      getUser: async (token: string) => {
        const user = sessions.get(token);
        return user ? { data: { user }, error: null } : { data: { user: null }, error: { message: "bad" } };
      },
    },
  },
}));

import { storage } from "../storage";
import { requireAuth } from "../middleware/auth";
import { createCoupleRouter, requireClient } from "./routes";

const verified = "2026-01-01T00:00:00Z";
const session = (email: string, over: object = {}) => ({ id: `sb-${email}`, email, email_confirmed_at: verified, app_metadata: {}, user_metadata: {}, ...over });

let app: express.Express;
let A: { weddingId: number; clientId: number; guestIds: number[] };
let B: { weddingId: number; clientId: number; guestIds: number[] };

async function makeCouple(tag: string, email: string) {
  const client = await storage.createUser({ username: email, email, name: `${tag} Couple`, role: "client", password: "x" } as any);
  const wedding = await storage.createWedding({
    title: `${tag} Wedding`, groomName: `${tag}G`, brideName: `${tag}B`, startDate: "2027-02-12", endDate: "2027-02-14",
    venue: "Udaipur", status: "planning", clientId: client.id,
    riskNotes: `SECRET-RISK-${tag}`, importantNotes: `SECRET-NOTE-${tag}`, decisionMaker: "internal",
  } as any);
  await storage.createEvent({ weddingId: wedding.id, name: "Sangeet", day: 2, startTime: "19:00", endTime: "23:00", expectedGuests: 50, status: "planned" } as any);
  await storage.createEvent({ weddingId: wedding.id, name: "Haldi", day: 1, startTime: "10:00", endTime: "13:00", expectedGuests: 40, status: "planned", notes: `INTERNAL-EVENT-NOTE-${tag}` } as any);
  const guestIds: number[] = [];
  const rows: Array<[string, string, number]> = [["Asha", "confirmed", 3], ["Bina", "declined", 1], ["Chetan", "pending", 2]];
  for (const [name, rsvpStatus, familySize] of rows) {
    const g = await storage.createGuest({ weddingId: wedding.id, name: `${name} ${tag}`, rsvpStatus, familySize, vipFlag: true, specialHandlingNotes: `SECRET-VIP-${tag}` } as any);
    guestIds.push(g.id);
  }
  await storage.createPaymentSchedule({ weddingId: wedding.id, type: "advance", description: "Booking advance", amount: 100000, paidAmount: 100000, dueDate: "2026-12-01", status: "paid" } as any);
  await storage.createPaymentSchedule({ weddingId: wedding.id, type: "milestone", description: "Second instalment", amount: 200000, paidAmount: 50000, dueDate: "2027-01-10", status: "partial" } as any);
  const vendor = await storage.createVendor({ name: `Decor ${tag}`, category: "decoration", status: "contracted", reliabilityNotes: `SECRET-VENDOR-${tag}`, phone: "9999999999" } as any);
  await storage.assignVendorToWedding(wedding.id, vendor.id);
  await storage.createTask({ weddingId: wedding.id, title: "Internal task", status: "pending", description: `SECRET-TASK-${tag}` } as any);
  await storage.createTask({ weddingId: wedding.id, title: "Done task", status: "completed" } as any);
  return { weddingId: wedding.id, clientId: client.id, guestIds };
}

beforeAll(async () => {
  process.env.ENABLE_COUPLE_PORTAL = "true";
  process.env.ALLOWED_EMAILS = "planner@pspl.test,admin@pspl.test";
  process.env.ADMIN_EMAILS = "admin@pspl.test";
  delete process.env.LOCAL_PREVIEW_AUTH;
  process.env.NODE_ENV = "test";

  A = await makeCouple("Alpha", "alpha.couple@example.com");
  B = await makeCouple("Beta", "beta.couple@example.com");
  await storage.createUser({ username: "orphan@example.com", email: "orphan@example.com", name: "No Wedding", role: "client", password: "x" } as any);

  sessions.set("alpha", session("alpha.couple@example.com"));
  sessions.set("alpha-forged", session("alpha.couple@example.com", { user_metadata: { assignedWeddingIds: [String(B.weddingId)], role: "admin" } }));
  sessions.set("alpha-unverified", session("alpha.couple@example.com", { email_confirmed_at: null }));
  sessions.set("stranger", session("stranger@example.com")); // valid Supabase user, no PSPL profile
  sessions.set("orphan", session("orphan@example.com")); // client profile, no wedding
  sessions.set("planner", session("planner@pspl.test", { app_metadata: { role: "wedding_planner_executive" } }));

  app = express();
  app.use(express.json());
  app.use("/api/couple", requireAuth, requireClient, createCoupleRouter());
  // An existing-style route that only checks "logged in", the exact risk the fence protects.
  app.get("/api/ai/notes", requireAuth, (_req, res) => res.json({ leaked: true }));
  app.get("/api/ping-staff", requireAuth, (req, res) => res.json({ role: req.user?.role }));
});

const get = (p: string, t?: string) => { const r = request(app).get(p); return t ? r.set("Authorization", `Bearer ${t}`) : r; };
const send = (m: "post" | "patch" | "delete", p: string, t: string, body?: object) => request(app)[m](p).set("Authorization", `Bearer ${t}`).send(body as object);

describe("couple login rules", () => {
  it("lets a planner-created, verified, wedding-linked couple in", async () => {
    const res = await get("/api/couple/weddings", "alpha").expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe("Alpha Wedding");
  });

  it("rejects no token, bad token, unverified email, unknown people and couples without a wedding", async () => {
    await get("/api/couple/weddings").expect(401);
    await get("/api/couple/weddings", "nope").expect(401);
    await get("/api/couple/weddings", "alpha-unverified").expect(403);
    await get("/api/couple/weddings", "stranger").expect(403);
    await get("/api/couple/weddings", "orphan").expect(403);
  });

  it("is off unless ENABLE_COUPLE_PORTAL=true", async () => {
    process.env.ENABLE_COUPLE_PORTAL = "false";
    await get("/api/couple/weddings", "alpha").expect(403);
    process.env.ENABLE_COUPLE_PORTAL = "true";
  });

  it("fences a couple session away from every non-couple route", async () => {
    await get("/api/ai/notes", "alpha").expect(403);
    await get("/api/ping-staff", "alpha").expect(403);
    await get("/api/ai/notes", "planner").expect(200); // staff unaffected
    expect((await get("/api/ping-staff", "planner").expect(200)).body.role).toBe("wedding_planner_executive");
  });

  it("keeps staff out of the couple API", async () => {
    await get("/api/couple/weddings", "planner").expect(403);
  });

  it("ignores wedding access or roles a user writes into their own metadata", async () => {
    const mine = await get(`/api/couple/weddings/${A.weddingId}/overview`, "alpha-forged").expect(200);
    expect(mine.body.wedding.title).toBe("Alpha Wedding");
    await get(`/api/couple/weddings/${B.weddingId}/overview`, "alpha-forged").expect(404);
    await get("/api/ai/notes", "alpha-forged").expect(403); // user_metadata.role=admin changes nothing
  });
});

describe("couple dashboard", () => {
  it("summarises itinerary, RSVP, payments, planning and vendors", async () => {
    const o = (await get(`/api/couple/weddings/${A.weddingId}/overview`, "alpha").expect(200)).body;
    expect(o.itinerary.map((e: any) => e.name)).toEqual(["Haldi", "Sangeet"]); // by day
    expect(o.rsvp).toEqual({ invited: 3, confirmed: 1, declined: 1, pending: 1, confirmedHeadcount: 3, totalHeadcount: 6 });
    expect(o.payments).toEqual({ total: 300000, paid: 150000, outstanding: 150000, next: { description: "Second instalment", amount: 150000, dueDate: "2027-01-10" } });
    expect(o.planning).toEqual({ openTasks: 1, completedTasks: 1 });
    expect(o.vendors).toEqual([{ id: expect.any(Number), name: "Decor Alpha", category: "decoration", status: "contracted" }]);
  });

  it("never exposes vendor costs, margins, commissions or internal budget lines (approved visibility rule)", async () => {
    // Internal money data that exists for this wedding: vendor budget lines, vendor payments, margin.
    await storage.createBudgetItem({ weddingId: A.weddingId, category: "decoration", description: "SECRET-BUDGET-LINE", estimatedCost: 8888881, actualCost: 8888882 } as any);
    await storage.upsertBudget(A.weddingId, { vendorBudget: 7777771, profitMargin: 6666661, totalVendorPaid: 5555551, totalVendorDue: 4444441, planningFee: 3333331, notes: "SECRET-BUDGET-NOTE" } as any);
    const bodies = JSON.stringify([
      (await get(`/api/couple/weddings/${A.weddingId}/overview`, "alpha")).body,
      (await get(`/api/couple/weddings/${A.weddingId}/payments`, "alpha")).body,
      (await get(`/api/couple/weddings/${A.weddingId}/guests`, "alpha")).body,
      (await get("/api/couple/weddings", "alpha")).body,
    ]);
    expect(bodies).not.toMatch(/SECRET-BUDGET|888888|777777|666666|555555|444444|333333|margin|commission|vendorBudget|estimatedCost|actualCost/i);
    // And the couple still has no route to the budget itself.
    await get(`/api/couple/weddings/${A.weddingId}/budget`, "alpha").expect(404);
    // (staff budget routes are fenced from couples by requireAuth; see the fence test and the browser journey)
  });

  it("never leaks internal planner data", async () => {
    const bodies = JSON.stringify([
      (await get(`/api/couple/weddings/${A.weddingId}/overview`, "alpha")).body,
      (await get(`/api/couple/weddings/${A.weddingId}/guests`, "alpha")).body,
      (await get(`/api/couple/weddings/${A.weddingId}/payments`, "alpha")).body,
      (await get("/api/couple/weddings", "alpha")).body,
    ]);
    expect(bodies).not.toMatch(/SECRET-|INTERNAL-EVENT-NOTE|riskNotes|decisionMaker|vipFlag|specialHandling|reliabilityNotes|9999999999/);
    expect(bodies).not.toContain("Beta"); // nothing from the other couple
  });
});

describe("couple guest list (collaborative planning)", () => {
  it("lets the couple add, edit and remove their own guests, with an audit trail", async () => {
    const created = await send("post", `/api/couple/weddings/${A.weddingId}/guests`, "alpha", { name: "  Dev Iyer ", familySize: 2, familySide: "groom", dietaryPreferences: "Jain", phone: "" }).expect(201);
    expect(created.body).toMatchObject({ name: "Dev Iyer", familySize: 2, familySide: "groom", dietaryPreferences: "Jain", phone: null, rsvpStatus: "pending" });
    const id = created.body.id;

    const patched = await send("patch", `/api/couple/weddings/${A.weddingId}/guests/${id}`, "alpha", { rsvpStatus: "confirmed", roomRequired: true }).expect(200);
    expect(patched.body).toMatchObject({ rsvpStatus: "confirmed", roomRequired: true });
    expect((await storage.getGuest(id))?.rsvpStatus).toBe("confirmed"); // persisted in core storage

    await send("delete", `/api/couple/weddings/${A.weddingId}/guests/${id}`, "alpha").expect(204);
    expect(await storage.getGuest(id)).toBeUndefined();

    const logs = (await storage.getActivityLogsByWedding(A.weddingId)).map((l) => l.action);
    expect(logs).toEqual(expect.arrayContaining(["couple.guest.created", "couple.guest.updated", "couple.guest.deleted"]));
  });

  it("rejects invalid input and fields couples must not set", async () => {
    const url = `/api/couple/weddings/${A.weddingId}/guests`;
    await send("post", url, "alpha", { name: "" }).expect(400);
    await send("post", url, "alpha", { name: "X", familySize: 0 }).expect(400);
    await send("post", url, "alpha", { name: "X", familySide: "everyone" }).expect(400);
    await send("post", url, "alpha", { name: "X", vipFlag: true }).expect(400);
    await send("post", url, "alpha", { name: "X", weddingId: B.weddingId }).expect(400);
    await send("post", url, "alpha", { name: "X", roomAllocated: "Suite 1" }).expect(400);
    await send("patch", `${url}/${A.guestIds[0]}`, "alpha", { specialHandlingNotes: "x" }).expect(400);
  });

  it("isolates couples from each other", async () => {
    await get(`/api/couple/weddings/${B.weddingId}/guests`, "alpha").expect(404);
    await get(`/api/couple/weddings/${B.weddingId}/payments`, "alpha").expect(404);
    await send("post", `/api/couple/weddings/${B.weddingId}/guests`, "alpha", { name: "Intruder" }).expect(404);
    // Guest belongs to B but the URL claims A: must not be editable.
    await send("patch", `/api/couple/weddings/${A.weddingId}/guests/${B.guestIds[0]}`, "alpha", { name: "Hacked" }).expect(404);
    await send("delete", `/api/couple/weddings/${A.weddingId}/guests/${B.guestIds[0]}`, "alpha").expect(404);
    expect((await storage.getGuest(B.guestIds[0]))?.name).toBe("Asha Beta");
    await get("/api/couple/weddings/abc/overview", "alpha").expect(404);
  });
});
