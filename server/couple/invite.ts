import { Router, type NextFunction, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { z } from "zod";
import { storage as defaultStorage } from "../storage";
import { requirePermission, requireWeddingAccess } from "../middleware/auth";

type Core = typeof defaultStorage;

/** Generates a Supabase sign-in link for an email. Injected so tests never touch the network. */
export type LinkGenerator = (email: string, redirectTo: string) => Promise<{ link: string } | { error: string }>;

const inviteInput = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(160),
}).strict();

export function publicBaseUrl(): string {
  return (process.env.PUBLIC_BASE_URL || process.env.APP_BASE_URL || "").replace(/\/+$/, "");
}

/**
 * Planner action: link a couple to a wedding and mint a one-time sign-in link to send over
 * WhatsApp (no email server needed). Nothing is sent by the system.
 *
 * Mounted at /api/couple-invites/:weddingId (planner auth; NOT inside the couple fence).
 */
export function createInviteRouter(generateLink: LinkGenerator, core: Core = defaultStorage) {
  const r = Router();
  r.use((_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });

  r.post(
    "/:weddingId",
    requirePermission("weddings:write"),
    requireWeddingAccess("weddingId"),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const weddingId = Number(req.params.weddingId);
        const wedding = Number.isInteger(weddingId) ? await core.getWedding(weddingId) : undefined;
        if (!wedding) return res.status(404).json({ message: "Wedding not found" });

        const parsed = inviteInput.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ message: "Name and a valid email are required" });
        const { name, email } = parsed.data;

        const base = publicBaseUrl();
        if (!base) return res.status(503).json({ message: "PUBLIC_BASE_URL is not configured" });

        // Never convert a staff account into a couple login.
        const existing = await core.getUserByEmail(email);
        if (existing && existing.role !== "client") {
          return res.status(409).json({ message: "That email belongs to a staff account" });
        }
        // Another couple's login cannot be re-pointed at this wedding by accident.
        if (wedding.clientId && wedding.clientId !== existing?.id) {
          return res.status(409).json({ message: "This wedding already has a different couple login. Remove it first." });
        }

        const client = existing ?? await core.createUser({
          username: email, email, name, role: "client",
          password: await bcrypt.hash(`profile-only:${crypto.randomBytes(16).toString("hex")}`, 10),
        } as any);
        if (wedding.clientId !== client.id) await core.updateWedding(wedding.id, { clientId: client.id } as any);

        const made = await generateLink(email, `${base}/couple`);
        if ("error" in made) return res.status(502).json({ message: "Could not create a sign-in link", detail: made.error });

        await core.createActivityLog({
          actorUserId: Number(req.user?.id) || null,
          action: "couple.invited", entityType: "wedding", entityId: String(wedding.id), weddingId: wedding.id,
          before: null, after: { clientUserId: client.id, email } as any, metadata: { source: "couple-portal" },
        });

        res.status(201).json({
          client: { id: client.id, name: client.name, email },
          link: made.link,
          whatsappText: `Namaste ${name.split(" ")[0]}, welcome to your wedding space with PS Premier Luxury. Tap to sign in and see your itinerary, guest list and payments: ${made.link}`,
          note: "Single-use link. Send it yourself; generate a new one if it expires.",
        });
      } catch (e) {
        next(e);
      }
    },
  );
  return r;
}
