import type { Express } from "express";
import { createServer, type Server } from "http";
import { registerAdminRoutes } from "./admin";
import { registerAnalyticsRoutes } from "./analytics";
import { registerCoreRoutes } from "./core";
import { registerLabsRoutes } from "./labs";
import { registerLegacyRoutes } from "./legacy";
import { registerConsultationRoutes } from "./consultation";
import { agentsRouter } from "./agents";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api/agents", agentsRouter);

  registerAdminRoutes(app);
  registerCoreRoutes(app);
  registerAnalyticsRoutes(app);
  registerLabsRoutes(app);
  registerLegacyRoutes(app);
  registerConsultationRoutes(app);

  return createServer(app);
}
