import { Router, Request, Response } from "express";
import { dispatch, dispatchToAll, inferRole } from "../agents/dispatcher";
import { AgentRole } from "../agents/types";
import { enrichLead } from "../skills/leadEnrichment";
import { generateDailyBrief } from "../skills/dailyBrief";
import { recommendVenues } from "../skills/venueRecommendation";
import { generateBudgetConsultation } from "../skills/budgetConsultation";
import { generateLuxuryContent } from "../skills/luxuryContent";

export const agentsRouter = Router();

/** POST /api/agents/dispatch — route a task to the best Ministry agent */
agentsRouter.post("/dispatch", async (req: Request, res: Response) => {
  const { input, role, context } = req.body as {
    input: string;
    role?: AgentRole;
    context?: Record<string, unknown>;
  };

  if (!input?.trim()) {
    return res.status(400).json({ error: "input is required" });
  }

  const result = await dispatch(input, { role, context });
  return res.json(result);
});

/** POST /api/agents/council — run all Ministry agents in parallel */
agentsRouter.post("/council", async (req: Request, res: Response) => {
  const { input, context } = req.body as {
    input: string;
    context?: Record<string, unknown>;
  };

  if (!input?.trim()) {
    return res.status(400).json({ error: "input is required" });
  }

  const results = await dispatchToAll(input, context);
  return res.json({ results });
});

/** GET /api/agents/infer?input=... — preview which agent would handle a task */
agentsRouter.get("/infer", (req: Request, res: Response) => {
  const input = String(req.query.input ?? "");
  return res.json({ role: inferRole(input) });
});

/** POST /api/agents/skills/enrich-lead */
agentsRouter.post("/skills/enrich-lead", async (req: Request, res: Response) => {
  const result = await enrichLead(req.body);
  return res.json(result);
});

/** POST /api/agents/skills/daily-brief */
agentsRouter.post("/skills/daily-brief", async (req: Request, res: Response) => {
  const brief = await generateDailyBrief(req.body);
  return res.json({ brief });
});

/** POST /api/agents/skills/venue-recommendation */
agentsRouter.post("/skills/venue-recommendation", async (req: Request, res: Response) => {
  const result = await recommendVenues(req.body);
  return res.json(result);
});

/** POST /api/agents/skills/budget-consultation */
agentsRouter.post("/skills/budget-consultation", async (req: Request, res: Response) => {
  const result = await generateBudgetConsultation(req.body);
  return res.json(result);
});

/** POST /api/agents/skills/luxury-content */
agentsRouter.post("/skills/luxury-content", async (req: Request, res: Response) => {
  const result = await generateLuxuryContent(req.body);
  return res.json(result);
});
