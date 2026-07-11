import type { Express, Request } from "express";
import { storage } from "../storage";
import { requireAuth, requirePermission } from "../middleware/auth";
import { insertAgentActionSchema, type InsertActivityLog } from "@shared/schema";
import { roleActionLevelMap, AUTO_EXECUTE_MAX_RISK, isLevelAllowed, type AgentActionLevel } from "@shared/agentActions";

function getActorUserId(req: Request): number | null {
  const id = req.user?.id;
  if (!id) return null;
  const n = Number(id);
  return Number.isFinite(n) ? n : null;
}

async function writeActivity(req: Request, log: Omit<InsertActivityLog, "actorUserId">) {
  await storage.createActivityLog({
    ...log,
    actorUserId: getActorUserId(req),
  });
}

export function registerAgentActionRoutes(app: Express) {
  // GET /api/agent-actions
  app.get(
    "/api/agent-actions",
    requireAuth,
    requirePermission("agent_actions:read"),
    async (req, res) => {
      try {
        const filters: { status?: string; weddingId?: number; entityType?: string } = {};
        if (req.query.status) filters.status = String(req.query.status);
        if (req.query.weddingId) {
          const wid = Number(req.query.weddingId);
          if (Number.isFinite(wid)) filters.weddingId = wid;
        }
        if (req.query.entityType) filters.entityType = String(req.query.entityType);

        const actions = await storage.getAgentActions(filters);
        res.json(actions);
      } catch (err) {
        console.error("[agentActions] GET error:", err);
        res.status(500).json({ error: "Failed to fetch agent actions" });
      }
    }
  );

  // POST /api/agent-actions
  app.post("/api/agent-actions", requireAuth, async (req, res) => {
    try {
      const role = req.user?.role ?? "client";
      const maxLevel: AgentActionLevel = roleActionLevelMap[role] ?? "view_only";
      const requestedLevel: AgentActionLevel = req.body.level as AgentActionLevel;

      if (!requestedLevel) {
        return res.status(400).json({ error: "level is required" });
      }

      if (!isLevelAllowed(maxLevel, requestedLevel)) {
        return res.status(403).json({
          error: "Action level not permitted for your role",
          yourMaxLevel: maxLevel,
          requestedLevel,
        });
      }

      const parsed = insertAgentActionSchema.safeParse({
        ...req.body,
        createdBy: getActorUserId(req),
      });

      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
      }

      const data = parsed.data;
      const riskScore: number = data.riskScore ?? 5;

      // Determine initial status based on level
      let status: string;
      let executedAt: Date | undefined;

      if (requestedLevel === "view_only" || requestedLevel === "draft_only") {
        status = "draft";
      } else if (requestedLevel === "suggest") {
        status = "pending";
      } else if (requestedLevel === "execute_approval") {
        status = "pending";
      } else if (requestedLevel === "auto_execute") {
        if (riskScore <= AUTO_EXECUTE_MAX_RISK) {
          status = "executed";
          executedAt = new Date();
        } else {
          // Downgrade to pending approval
          status = "pending";
        }
      } else {
        status = "pending";
      }

      const action = await storage.createAgentAction({
        ...data,
        status,
        executedAt: executedAt ?? null,
      });

      await writeActivity(req, {
        action: "agent_action_created",
        entityType: action.entityType,
        entityId: action.entityId,
        weddingId: action.weddingId ?? undefined,
        after: { actionId: action.id, name: action.name, level: action.level, status: action.status },
      });

      res.status(201).json(action);
    } catch (err) {
      console.error("[agentActions] POST error:", err);
      res.status(500).json({ error: "Failed to create agent action" });
    }
  });

  // PATCH /api/agent-actions/:id/approve
  app.patch(
    "/api/agent-actions/:id/approve",
    requireAuth,
    requirePermission("agent_actions:approve"),
    async (req, res) => {
      try {
        const { id } = req.params;
        const action = await storage.getAgentAction(id);
        if (!action) return res.status(404).json({ error: "Agent action not found" });

        const approvedBy = getActorUserId(req) ?? undefined;
        const updated = await storage.updateAgentActionStatus(id, "approved", approvedBy);

        await writeActivity(req, {
          action: "agent_action_approved",
          entityType: action.entityType,
          entityId: action.entityId,
          weddingId: action.weddingId ?? undefined,
          before: { status: action.status },
          after: { status: "approved", approvedBy },
        });

        res.json(updated);
      } catch (err) {
        console.error("[agentActions] PATCH approve error:", err);
        res.status(500).json({ error: "Failed to approve agent action" });
      }
    }
  );

  // PATCH /api/agent-actions/:id/reject
  app.patch(
    "/api/agent-actions/:id/reject",
    requireAuth,
    requirePermission("agent_actions:approve"),
    async (req, res) => {
      try {
        const { id } = req.params;
        const action = await storage.getAgentAction(id);
        if (!action) return res.status(404).json({ error: "Agent action not found" });

        const updated = await storage.updateAgentActionStatus(id, "rejected");

        await writeActivity(req, {
          action: "agent_action_rejected",
          entityType: action.entityType,
          entityId: action.entityId,
          weddingId: action.weddingId ?? undefined,
          before: { status: action.status },
          after: { status: "rejected" },
        });

        res.json(updated);
      } catch (err) {
        console.error("[agentActions] PATCH reject error:", err);
        res.status(500).json({ error: "Failed to reject agent action" });
      }
    }
  );

  // PATCH /api/agent-actions/:id/execute
  app.patch(
    "/api/agent-actions/:id/execute",
    requireAuth,
    requirePermission("agent_actions:execute"),
    async (req, res) => {
      try {
        const { id } = req.params;
        const action = await storage.getAgentAction(id);
        if (!action) return res.status(404).json({ error: "Agent action not found" });

        const executedAt = new Date();
        const updated = await storage.updateAgentActionStatus(id, "executed", undefined, executedAt);

        await writeActivity(req, {
          action: "agent_action_executed",
          entityType: action.entityType,
          entityId: action.entityId,
          weddingId: action.weddingId ?? undefined,
          before: { status: action.status },
          after: { status: "executed", executedAt },
        });

        res.json(updated);
      } catch (err) {
        console.error("[agentActions] PATCH execute error:", err);
        res.status(500).json({ error: "Failed to execute agent action" });
      }
    }
  );
}
