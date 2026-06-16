import type { Express } from "express";
import { createServer, type Server } from "http";
import { registerAdminRoutes } from "./admin";
import { registerAnalyticsRoutes } from "./analytics";
import { registerCoreRoutes } from "./core";
import { registerLabsRoutes } from "./labs";
import { registerLegacyRoutes } from "./legacy";
import { registerAgentActionRoutes } from "./agentActions";

export async function registerRoutes(app: Express): Promise<Server> {
  registerAdminRoutes(app);
  registerCoreRoutes(app);
  registerAnalyticsRoutes(app);
  registerLabsRoutes(app);
  registerLegacyRoutes(app);
  registerAgentActionRoutes(app);

  return createServer(app);
}
