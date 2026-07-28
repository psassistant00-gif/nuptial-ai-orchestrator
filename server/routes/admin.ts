import type { Express } from "express";
import { storage } from "../storage";
import { getEnvironmentStatus } from "../env";
import { requireAuth, requirePermission, requireRole } from "../middleware/auth";
import { db } from "../database";
import { sql } from "drizzle-orm";

export function registerAdminRoutes(app: Express) {
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      database: process.env.DATABASE_URL ? "configured" : "memory",
    });
  });

  app.get("/api/health/config", async (_req, res) => {
    const envStatus = getEnvironmentStatus();

    let dbConnected = false;
    if (db) {
      try {
        await db.execute(sql`SELECT 1`);
        dbConnected = true;
      } catch {
        dbConnected = false;
      }
    }

    // Hermes bridge status — booleans and a timestamp only, no secrets
    const bridgeEnabled = process.env.ENABLE_HERMES_BRIDGE === "true";
    const bridgeTokenConfigured = Boolean(process.env.HERMES_SERVICE_TOKEN);
    let lastFounderBriefAt: string | null = null;
    if (bridgeEnabled && bridgeTokenConfigured) {
      try {
        const logs = await storage.getActivityLogsByEntity("bridge", "hermes");
        const latest = logs
          .filter((l) => l.action === "bridge:founder-brief" && l.createdAt)
          .sort(
            (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime(),
          )[0];
        lastFounderBriefAt = latest?.createdAt ? new Date(latest.createdAt).toISOString() : null;
      } catch {
        // status reporting must never fail the health endpoint
      }
    }

    res.json({
      readyForProduction: envStatus.readyForProduction && dbConnected,
      missingEnvVars: envStatus.missingRequired,
      dbConnected,
      nodeEnv: envStatus.nodeEnv,
      bridge: {
        enabled: bridgeEnabled,
        tokenConfigured: bridgeTokenConfigured,
        mounted: bridgeEnabled && bridgeTokenConfigured,
        lastFounderBriefAt,
      },
      // extended detail
      port: envStatus.port,
      required: envStatus.required,
      optional: envStatus.optional,
    });
  });

  app.get("/api/access/handshake", requireAuth, (req, res) => {
    res.json({
      authenticated: true,
      user: {
        id: req.user?.id,
        email: req.user?.email,
        role: req.user?.role,
        name: req.user?.user_metadata?.name,
        assignedEvents: req.user?.user_metadata?.assignedWeddingIds || null,
        permissions: null,
      },
    });
  });

  app.get("/api/admin/ping", requireAuth, requireRole("admin"), (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/admin/activity", requireAuth, requirePermission("activity:read"), async (req, res) => {
    const limit = Number(req.query.limit || 100);
    res.json(await storage.getRecentActivityLogs(Number.isFinite(limit) ? limit : 100));
  });
}
