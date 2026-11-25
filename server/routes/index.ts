import type { Express } from "express";
import { createServer, type Server } from "http";
import { registerAdminRoutes } from "./admin";
import { registerAnalyticsRoutes } from "./analytics";
import { registerCoreRoutes } from "./core";
import { registerLabsRoutes } from "./labs";
import { registerLegacyRoutes } from "./legacy";
import { registerConsultationRoutes } from "./consultation";
import { agentsRouter } from "./agents";
import { registerAgentActionRoutes } from "./agentActions";
import { requireAuth } from "../middleware/auth";
import { requireServiceAuth } from "../middleware/serviceAuth";
import { bridgeRouter } from "./bridge";
import { mountGuestExperience } from "../guestExperience";
import { couplePortalEnabled } from "../couple/clientAuth";
import { createCoupleRouter, requireClient } from "../couple/routes";
import { createInviteRouter } from "../couple/invite";
import { supabaseAdmin } from "../lib/supabaseServer";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api/agents", requireAuth, agentsRouter);

  // Hermes read-only bridge — fail closed: mounted only when explicitly
  // enabled AND a service token exists (docs/HERMES_WEDDING_OS_BRIDGE_PLAN.md).
  if (process.env.ENABLE_HERMES_BRIDGE === "true" && process.env.HERMES_SERVICE_TOKEN) {
    app.use("/api/bridge", requireServiceAuth, bridgeRouter);
  }

  registerAdminRoutes(app);
  registerCoreRoutes(app);
  registerAnalyticsRoutes(app);
  registerLabsRoutes(app);
  registerLegacyRoutes(app);
  registerConsultationRoutes(app);
  registerAgentActionRoutes(app);

  // Guest Experience module: mounts only when ENABLE_GUEST_EXPERIENCE=true (docs/GUEST_EXPERIENCE_SPEC.md).
  await mountGuestExperience(app);

  // Couple portal: login for couples whose planner created their client profile.
  // Fenced in requireAuth so a client session cannot reach any other API.
  if (couplePortalEnabled()) {
    app.use("/api/couple", requireAuth, requireClient, createCoupleRouter());
    app.use(
      "/api/couple-invites",
      requireAuth,
      createInviteRouter(async (email, redirectTo) => {
        // The page at redirectTo exchanges token_hash for a session with verifyOtp, so no Supabase
        // redirect-URL allow-list is needed and a link-preview fetch cannot consume the token.
        const { data, error } = await supabaseAdmin.auth.admin.generateLink({ type: "magiclink", email });
        const hashed = data?.properties?.hashed_token;
        return error || !hashed
          ? { error: error?.message || "No token returned" }
          : { link: `${redirectTo}?token_hash=${encodeURIComponent(hashed)}&type=magiclink` };
      }),
    );
  }

  return createServer(app);
}
