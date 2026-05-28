import type { Express } from "express";
import { storage } from "../storage";
import { getEnvironmentStatus } from "../env";
import { requireAuth, requirePermission, requireRole } from "../middleware/auth";

export function registerAdminRoutes(app: Express) {
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      database: process.env.DATABASE_URL ? "configured" : "memory",
    });
  });

  app.get("/api/health/config", (_req, res) => {
    res.json(getEnvironmentStatus());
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
