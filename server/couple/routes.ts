import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { storage as defaultStorage } from "../storage";
import type { Guest, Wedding } from "@shared/schema";

type Core = typeof defaultStorage;

const side = z.enum(["bride", "groom", "common"]);
const rsvp = z.enum(["pending", "confirmed", "declined"]);
const clean = (max: number) => z.string().trim().max(max).transform((s) => (s === "" ? null : s));

const guestFields = {
  name: z.string().trim().min(1).max(120),
  email: clean(160).optional(),
  phone: clean(30).optional(),
  familySize: z.number().int().min(1).max(30).optional(),
  familySide: side.optional(),
  city: clean(80).optional(),
  dietaryPreferences: clean(200).optional(),
  rsvpStatus: rsvp.optional(),
  roomRequired: z.boolean().optional(),
  pickupRequired: z.boolean().optional(),
};
const guestCreate = z.object(guestFields).strict();
const guestUpdate = z.object(guestFields).partial().strict();

// Explicit allow-lists: internal fields (risk notes, VIP flags, special handling,
// planner margins, vendor reliability notes, contact details of vendors) never leave the server.
function weddingDto(w: Wedding) {
  return {
    id: w.id, title: w.title, brideName: w.brideName, groomName: w.groomName,
    startDate: w.startDate, endDate: w.endDate, venue: w.venue, status: w.status,
  };
}
function guestDto(g: Guest) {
  return {
    id: g.id, name: g.name, email: g.email, phone: g.phone, familySize: g.familySize,
    rsvpStatus: g.rsvpStatus, familySide: g.familySide, city: g.city,
    dietaryPreferences: g.dietaryPreferences, arrivalStatus: g.arrivalStatus,
    roomRequired: g.roomRequired, roomAllocated: g.roomAllocated, pickupRequired: g.pickupRequired,
  };
}

export function requireClient(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: "Authentication required" });
  if (req.user.role !== "client") return res.status(403).json({ error: "Couple access only" });
  next();
}

export function createCoupleRouter(core: Core = defaultStorage) {
  const r = Router();
  r.use((_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });

  const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) =>
    (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);

  async function ownWeddings(req: Request) {
    return core.getWeddingsByClient(Number(req.user!.id));
  }

  // Loads :weddingId only if it belongs to this couple; otherwise a uniform 404.
  const scoped = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.weddingId);
      const wedding = Number.isInteger(id) ? (await ownWeddings(req)).find((w) => w.id === id) : undefined;
      if (!wedding) return res.status(404).json({ message: "Wedding not found" });
      res.locals.wedding = wedding;
      next();
    } catch (e) {
      next(e);
    }
  };

  async function audit(req: Request, weddingId: number, action: string, entityId: number | string, before: unknown, after: unknown) {
    try {
      await core.createActivityLog({
        actorUserId: Number(req.user!.id),
        action, entityType: "guest", entityId: String(entityId), weddingId,
        before: (before ?? null) as any, after: (after ?? null) as any,
        metadata: { source: "couple-portal" },
      });
    } catch (e) { console.error("[couple] activity log failed:", (e as Error).message); }
  }

  r.get("/weddings", wrap(async (req, res) => {
    res.json((await ownWeddings(req)).map(weddingDto));
  }));

  r.get("/weddings/:weddingId/overview", scoped, wrap(async (_req, res) => {
    const w = res.locals.wedding as Wedding;
    const [events, guests, schedule, tasks, vendors] = await Promise.all([
      core.getEventsByWedding(w.id), core.getGuestsByWedding(w.id),
      core.getPaymentSchedules({ weddingId: w.id }), core.getTasksByWedding(w.id),
      core.getVendorsByWedding(w.id),
    ]);
    const confirmed = guests.filter((g) => g.rsvpStatus === "confirmed");
    const total = schedule.reduce((s, p) => s + (p.amount || 0), 0);
    const paid = schedule.reduce((s, p) => s + (p.paidAmount || 0), 0);
    const nextDue = schedule
      .filter((p) => (p.amount || 0) - (p.paidAmount || 0) > 0 && p.dueDate)
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))[0];
    res.json({
      wedding: weddingDto(w),
      itinerary: events
        .slice().sort((a, b) => a.day - b.day || a.startTime.localeCompare(b.startTime))
        .map((e) => ({ id: e.id, name: e.name, day: e.day, startTime: e.startTime, endTime: e.endTime, status: e.status })),
      rsvp: {
        invited: guests.length,
        confirmed: confirmed.length,
        declined: guests.filter((g) => g.rsvpStatus === "declined").length,
        pending: guests.filter((g) => !g.rsvpStatus || g.rsvpStatus === "pending").length,
        confirmedHeadcount: confirmed.reduce((s, g) => s + (g.familySize || 1), 0),
        totalHeadcount: guests.reduce((s, g) => s + (g.familySize || 1), 0),
      },
      payments: {
        total, paid, outstanding: Math.max(total - paid, 0),
        next: nextDue ? { description: nextDue.description, amount: (nextDue.amount || 0) - (nextDue.paidAmount || 0), dueDate: nextDue.dueDate } : null,
      },
      planning: { openTasks: tasks.filter((t) => t.status !== "completed").length, completedTasks: tasks.filter((t) => t.status === "completed").length },
      vendors: vendors.map((v) => ({ id: v.id, name: v.name, category: v.category, status: v.status })),
    });
  }));

  r.get("/weddings/:weddingId/guests", scoped, wrap(async (_req, res) => {
    res.json((await core.getGuestsByWedding((res.locals.wedding as Wedding).id)).map(guestDto));
  }));

  r.post("/weddings/:weddingId/guests", scoped, wrap(async (req, res) => {
    const w = res.locals.wedding as Wedding;
    const parsed = guestCreate.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid guest", issues: parsed.error.issues.map((i) => i.message) });
    const created = await core.createGuest({ weddingId: w.id, rsvpStatus: "pending", ...parsed.data } as any);
    await audit(req, w.id, "couple.guest.created", created.id, null, guestDto(created));
    res.status(201).json(guestDto(created));
  }));

  r.patch("/weddings/:weddingId/guests/:guestId", scoped, wrap(async (req, res) => {
    const w = res.locals.wedding as Wedding;
    const guest = await core.getGuest(Number(req.params.guestId));
    if (!guest || guest.weddingId !== w.id) return res.status(404).json({ message: "Guest not found" });
    const parsed = guestUpdate.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid guest", issues: parsed.error.issues.map((i) => i.message) });
    const updated = await core.updateGuest(guest.id, parsed.data as any);
    await audit(req, w.id, "couple.guest.updated", guest.id, guestDto(guest), updated ? guestDto(updated) : null);
    res.json(updated ? guestDto(updated) : null);
  }));

  r.delete("/weddings/:weddingId/guests/:guestId", scoped, wrap(async (req, res) => {
    const w = res.locals.wedding as Wedding;
    const guest = await core.getGuest(Number(req.params.guestId));
    if (!guest || guest.weddingId !== w.id) return res.status(404).json({ message: "Guest not found" });
    await core.deleteGuest(guest.id);
    await audit(req, w.id, "couple.guest.deleted", guest.id, guestDto(guest), null);
    res.status(204).end();
  }));

  r.get("/weddings/:weddingId/payments", scoped, wrap(async (_req, res) => {
    const rows = await core.getPaymentSchedules({ weddingId: (res.locals.wedding as Wedding).id });
    res.json(rows.map((p) => ({
      id: p.id, type: p.type, description: p.description, amount: p.amount,
      paidAmount: p.paidAmount, dueDate: p.dueDate, status: p.status,
    })));
  }));

  r.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error("[couple] error:", err?.message);
    res.status(500).json({ message: "Something went wrong" });
  });
  return r;
}
