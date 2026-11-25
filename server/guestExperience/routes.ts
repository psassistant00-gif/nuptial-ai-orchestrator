import { Router, type NextFunction, type Request, type RequestHandler, type Response } from "express";
import rateLimit from "express-rate-limit";
import { ZodError, type ZodTypeAny, type z } from "zod";
import type { IStorage } from "../storage";
import { requirePermission, requireWeddingAccess } from "../middleware/auth";
import type { GeRepo, PhotoStatus } from "./repo";
import { GeError, type GeService, type GuestCtx } from "./service";
import { hashToken, isPlausibleToken, verifyPhotoSignature } from "./tokens";
import { PhotoValidationError } from "./photoStorage";
import * as S from "./schemas";
import { gameInputSchema } from "./games";

declare global {
  namespace Express {
    interface Request {
      guestCtx?: GuestCtx;
    }
  }
}

// ── Shared plumbing ────────────────────────────────────────────────────────────

const wrap = (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler => (req, res, next) => {
  fn(req, res).catch(next);
};

function parse<T extends ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  return schema.parse(body);
}

function errorHandler(err: unknown, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(err);
  if (err instanceof GeError) return res.status(err.status).json({ error: err.message });
  if (err instanceof PhotoValidationError) return res.status(400).json({ error: err.message });
  if (err instanceof ZodError) {
    const first = err.issues[0];
    return res.status(400).json({ error: first?.message || "Please check your details", field: first?.path.join(".") || undefined });
  }
  console.error("[guest-experience] unexpected error:", err);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

const id = (req: Request, name = "id") => {
  const n = Number(req.params[name]);
  if (!Number.isInteger(n) || n <= 0) throw new GeError(400, "Invalid id");
  return n;
};

const actor = (req: Request) => (req.user?.id !== undefined ? String(req.user.id) : undefined);

function baseUrl(req: Request): string {
  const configured = process.env.PUBLIC_BASE_URL || process.env.VITE_PUBLIC_SITE_URL;
  return configured && /^https?:\/\//.test(configured) ? configured : `${req.protocol}://${req.get("host")}`;
}

// ── Guest router: /api/g/:token/* ──────────────────────────────────────────────

/** Counts only FAILED lookups per IP, so probing is throttled but a venue full of guests sharing Wi-Fi is not. */
export const failedTokenLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please wait a minute and try again." },
});

const perTokenLimiter = (max: number) => rateLimit({
  windowMs: 60_000,
  max,
  keyGenerator: (req) => String(req.params.token ?? "none"),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "You are going a little fast. Please wait a moment." },
});

/** Resolves the personal link to one guest. The token never populates `req.user`, so it can never reach planner routes. */
export function guestAuth(repo: GeRepo, core: IStorage): RequestHandler {
  return (req, res, next) => {
    (async () => {
      const token = req.params.token;
      // One generic answer for every failure so the endpoint cannot be used to probe.
      const invalid = () => res.status(404).json({ error: "This link is not valid. Please ask your wedding coordinator for a new one." });
      if (!isPlausibleToken(token)) return invalid();
      const access = await repo.findAccessByHash(hashToken(token));
      if (!access || access.revokedAt || access.expiresAt.getTime() <= Date.now()) return invalid();
      const [guest, wedding] = await Promise.all([core.getGuest(access.guestId), core.getWedding(access.weddingId)]);
      if (!guest || !wedding || guest.weddingId !== wedding.id) return invalid(); // deleted guest ⇒ link dies
      if (!access.lastSeenAt || Date.now() - access.lastSeenAt.getTime() > 60_000) {
        repo.touchAccess(access.id).catch((e) => console.error("[guest-experience] touch failed:", e.message));
      }
      req.guestCtx = { accessId: access.id, guest, wedding };
      return next();
    })().catch(next);
  };
}

export function createGuestRouter(repo: GeRepo, core: IStorage, svc: GeService): Router {
  const r = Router({ mergeParams: true });
  const ctx = (req: Request) => req.guestCtx!;
  const writes = perTokenLimiter(40);

  r.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.set("Referrer-Policy", "no-referrer");
    next();
  });
  r.use(guestAuth(repo, core));
  r.use(perTokenLimiter(300));

  r.get("/", wrap(async (req, res) => res.json(await svc.bootstrap(ctx(req)))));

  r.get("/manifest", wrap(async (req, res) => {
    const w = ctx(req).wedding;
    res.type("application/manifest+json").json({
      name: w.title, short_name: `${w.brideName} & ${w.groomName}`.slice(0, 20),
      start_url: `/g/${req.params.token}`, scope: "/g/", display: "standalone",
      background_color: "#F8F5EF", theme_color: "#541F32",
      icons: [
        { src: "/guest-icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/guest-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
    });
  }));

  r.post("/rsvp", writes, wrap(async (req, res) => res.json(await svc.submitRsvp(ctx(req), parse(S.rsvpInput, req.body)))));

  r.put("/travel/:direction", writes, wrap(async (req, res) => {
    const direction = req.params.direction;
    if (direction !== "arrival" && direction !== "departure") throw new GeError(400, "Direction must be arrival or departure");
    res.json(await svc.submitTravel(ctx(req), direction, parse(S.travelInput, req.body)));
  }));

  r.get("/announcements", wrap(async (req, res) => res.json(await svc.guestAnnouncements(ctx(req)))));
  r.post("/announcements/:id/read", wrap(async (req, res) => {
    await svc.markAnnouncementRead(ctx(req), id(req));
    res.status(204).end();
  }));

  r.get("/posts", wrap(async (req, res) => res.json(await svc.guestPosts(ctx(req)))));
  r.post("/posts", writes, wrap(async (req, res) => res.status(201).json(await svc.createPost(ctx(req), parse(S.postInput, req.body)))));
  r.post("/posts/:id/report", writes, wrap(async (req, res) => {
    await svc.reportPost(ctx(req), id(req));
    res.status(204).end();
  }));

  r.get("/photos", wrap(async (req, res) => res.json(await svc.guestPhotos(ctx(req)))));
  r.post("/photos", writes, wrap(async (req, res) => res.status(201).json(await svc.uploadPhoto(ctx(req), parse(S.photoInput, req.body)))));

  r.get("/games", wrap(async (req, res) => res.json(await svc.guestGames(ctx(req)))));
  r.post("/games/:id/submit", writes, wrap(async (req, res) => res.json(await svc.submitGame(ctx(req), id(req), parse(S.submitGameInput, req.body).answers))));
  r.get("/leaderboard", wrap(async (req, res) => res.json(await svc.leaderboard(ctx(req)))));

  r.get("/requests", wrap(async (req, res) => res.json(await svc.guestRequests(ctx(req)))));
  r.post("/requests", writes, wrap(async (req, res) => res.status(201).json(await svc.createRequest(ctx(req), parse(S.requestInput, req.body)))));

  r.post("/concierge", writes, wrap(async (req, res) => res.json(await svc.askConcierge(ctx(req), parse(S.conciergeInput, req.body).question))));

  r.use(errorHandler);
  return r;
}

// ── Signed photo files: /api/ge/files/:id?exp&dl&sig ───────────────────────────

export function photoFileHandler(svc: GeService): RequestHandler {
  return wrap(async (req, res) => {
    const photoId = String(req.params.id);
    if (!verifyPhotoSignature(photoId, req.query.exp, req.query.dl, req.query.sig)) {
      return res.status(403).json({ error: "This link has expired" });
    }
    const file = await svc.photoFile(photoId);
    res.set({
      "Content-Type": file.mime,
      "Cache-Control": "private, max-age=600",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    });
    if (req.query.dl === "1") res.set("Content-Disposition", `attachment; filename="${file.filename}"`);
    return res.send(file.data);
  });
}

// ── Planner router: /api/ge/* (mounted behind requireAuth) ─────────────────────

export function createPlannerRouter(svc: GeService): Router {
  const r = Router();
  const read = requirePermission("guests:read");
  const write = requirePermission("guests:write");
  const access = requireWeddingAccess("weddingId");
  const w = (req: Request) => id(req, "weddingId");

  r.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  r.get("/weddings/:weddingId/overview", read, access, wrap(async (req, res) => res.json(await svc.overview(w(req)))));
  r.get("/weddings/:weddingId/guests", read, access, wrap(async (req, res) => res.json(await svc.guestRows(w(req)))));

  r.get("/weddings/:weddingId/guests/:guestId/history", read, access, wrap(async (req, res) =>
    res.json(await svc.guestHistory(w(req), id(req, "guestId")))));

  // Links: the raw token is returned ONCE, here, and never stored.
  r.post("/weddings/:weddingId/guests/:guestId/link", write, access, wrap(async (req, res) =>
    res.status(201).json(await svc.issueLink(w(req), id(req, "guestId"), actor(req), baseUrl(req)))));
  r.delete("/weddings/:weddingId/guests/:guestId/link", write, access, wrap(async (req, res) => {
    await svc.revokeLink(w(req), id(req, "guestId"), actor(req));
    res.status(204).end();
  }));
  r.post("/weddings/:weddingId/links/bulk", write, access, wrap(async (req, res) =>
    res.status(201).json(await svc.issueBulk(w(req), actor(req), baseUrl(req), req.body?.onlyMissing !== false))));

  r.get("/weddings/:weddingId/travel", read, access, wrap(async (req, res) => res.json(await svc.travelBoard(w(req)))));
  r.patch("/weddings/:weddingId/travel/:id", write, access, wrap(async (req, res) =>
    res.json(await svc.updateTravel(w(req), id(req), parse(S.travelOpsInput, req.body), actor(req)))));

  r.get("/weddings/:weddingId/announcements", read, access, wrap(async (req, res) => res.json(await svc.plannerAnnouncements(w(req)))));
  r.post("/weddings/:weddingId/announcements", write, access, wrap(async (req, res) =>
    res.status(201).json(await svc.createAnnouncement(w(req), parse(S.announcementInput, req.body), actor(req)))));
  r.post("/weddings/:weddingId/announcements/:id/publish", write, access, wrap(async (req, res) =>
    res.json(await svc.publishAnnouncement(w(req), id(req), actor(req)))));

  r.get("/weddings/:weddingId/photos", read, access, wrap(async (req, res) => {
    const status = (["pending", "approved", "rejected", "hidden"].includes(String(req.query.status)) ? req.query.status : "pending") as PhotoStatus;
    res.json(await svc.plannerPhotos(w(req), status));
  }));
  r.post("/weddings/:weddingId/photos/:id/status", write, access, wrap(async (req, res) => {
    const photoId = String(req.params.id);
    res.json(await svc.setPhotoStatus(w(req), photoId, parse(S.statusInput, req.body).status, actor(req)));
  }));

  r.get("/weddings/:weddingId/posts", read, access, wrap(async (req, res) => res.json(await svc.plannerPosts(w(req)))));
  r.post("/weddings/:weddingId/posts/:id/status", write, access, wrap(async (req, res) =>
    res.json(await svc.setPostStatus(w(req), id(req), parse(S.postStatusInput, req.body).status, actor(req)))));

  r.get("/weddings/:weddingId/requests", read, access, wrap(async (req, res) => res.json(await svc.plannerRequests(w(req)))));
  r.patch("/weddings/:weddingId/requests/:id", write, access, wrap(async (req, res) =>
    res.json(await svc.updateRequest(w(req), id(req), parse(S.requestOpsInput, req.body), actor(req)))));

  // RSVP AI: analyze proposes, apply commits (human in the loop), nothing is ever sent.
  r.get("/weddings/:weddingId/rsvp/analyses", read, access, wrap(async (req, res) => res.json(await svc.rsvpHistory(w(req)))));
  r.post("/weddings/:weddingId/rsvp/analyze", write, access, wrap(async (req, res) => {
    const body = parse(S.rsvpAnalyzeInput, req.body);
    res.status(201).json(await svc.analyzeRsvp(w(req), body.message, body.guestId, actor(req)));
  }));
  r.post("/weddings/:weddingId/rsvp/analyses/:id/apply", write, access, wrap(async (req, res) => {
    const guestId = Number(req.body?.guestId);
    if (!Number.isInteger(guestId) || guestId <= 0) throw new GeError(400, "Choose which guest to update");
    res.json(await svc.applyRsvp(w(req), id(req), guestId, actor(req)));
  }));
  r.post("/weddings/:weddingId/rsvp/analyses/:id/dismiss", write, access, wrap(async (req, res) => {
    await svc.dismissRsvp(w(req), id(req), actor(req));
    res.status(204).end();
  }));
  r.post("/weddings/:weddingId/rsvp/analyses/:id/preview", read, access, wrap(async (req, res) => {
    const guestId = Number(req.body?.guestId);
    if (!Number.isInteger(guestId) || guestId <= 0) throw new GeError(400, "Choose which guest to preview");
    res.json({ preview: await svc.previewForGuest(w(req), id(req), guestId) });
  }));

  r.get("/weddings/:weddingId/events", read, access, wrap(async (req, res) => res.json(await svc.plannerEvents(w(req)))));
  r.put("/weddings/:weddingId/events/:id/details", write, access, wrap(async (req, res) => {
    await svc.setEventDetails(w(req), id(req), parse(S.eventDetailsInput, req.body), actor(req));
    res.status(204).end();
  }));

  r.get("/weddings/:weddingId/games", read, access, wrap(async (req, res) => res.json(await svc.plannerGames(w(req)))));
  r.post("/weddings/:weddingId/games", write, access, wrap(async (req, res) =>
    res.status(201).json(await svc.createGame(w(req), parse(gameInputSchema, req.body), actor(req)))));

  r.use(errorHandler);
  return r;
}
