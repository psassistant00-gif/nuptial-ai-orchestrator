import type { Express } from "express";
import { storage } from "../storage";
import { requireAuth } from "../middleware/auth";
import { getGeDb, isGuestExperienceEnabled } from "./db";
import { createRepo } from "./repo";
import { createService } from "./service";
import { createGuestRouter, createPlannerRouter, failedTokenLimiter, photoFileHandler } from "./routes";
import { signPhotoUrl } from "./tokens";
import { seedGuestDemo } from "./seed";

/**
 * Mounts the Guest Experience module. Fails CLOSED: it mounts nothing unless
 * ENABLE_GUEST_EXPERIENCE=true, the database is migrated, and (in production) a
 * signing secret is configured. The frozen internal MVP is untouched otherwise.
 */
export async function mountGuestExperience(app: Express): Promise<boolean> {
  if (!isGuestExperienceEnabled()) return false;

  try {
    if (process.env.NODE_ENV === "production") signPhotoUrl("startup-check"); // throws if GE_SIGNING_SECRET missing

    const db = await getGeDb();
    const repo = createRepo(db);
    const service = createService(repo, storage);

    app.get("/api/ge/files/:id", photoFileHandler(service)); // signature-authenticated, so it sits outside requireAuth
    app.use("/api/g/:token", failedTokenLimiter, createGuestRouter(repo, storage, service));
    app.use("/api/ge", requireAuth, createPlannerRouter(service));

    console.log("[guest-experience] mounted at /api/g/* (guests) and /api/ge/* (planner)");

    if (process.env.GE_SEED_DEMO === "true") {
      const base = process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 5051}`;
      const result = await seedGuestDemo({ core: storage, repo, service, baseUrl: base });
      console.log(`[guest-experience] demo wedding #${result.weddingId} ready (${result.guestCount} guests, ${result.created ? "created" : "reused"})`);
      for (const l of result.demoLinks) console.log(`[guest-experience] demo guest link · ${l.name}: ${l.url}`);
    }
    return true;
  } catch (err) {
    console.error(`[guest-experience] NOT mounted: ${(err as Error).message}`);
    return false;
  }
}
