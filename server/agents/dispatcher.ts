import { AgentRole, AgentResult } from "./types";
import { runCEOAgent } from "./ceo";
import { runSalesAgent } from "./sales";
import { runWeddingDirectorAgent } from "./weddingDirector";
import { runOperationsAgent } from "./operations";
import { runContentAgent } from "./content";
import { runFinanceAgent } from "./finance";

const ROLE_KEYWORDS: Record<AgentRole, string[]> = {
  ceo: ["brief", "strategy", "decision", "priority", "overview", "revenue", "business"],
  sales: ["lead", "follow up", "proposal", "quote", "inquiry", "prospect", "qualify"],
  weddingDirector: ["design", "décor", "ritual", "guest experience", "moodboard", "venue", "theme", "timeline", "run of show"],
  operations: ["vendor", "logistics", "checklist", "payment schedule", "booking", "confirm", "coordinate"],
  content: ["caption", "instagram", "post", "content", "reel", "hook", "copy", "brand"],
  finance: ["invoice", "receivable", "budget", "payment", "outstanding", "profitability", "cost"],
};

/**
 * Infers the most appropriate agent role from a free-text task description.
 * Falls back to CEO agent if no clear match.
 */
export function inferRole(input: string): AgentRole {
  const lower = input.toLowerCase();
  let best: AgentRole = "ceo";
  let bestScore = 0;

  for (const [role, keywords] of Object.entries(ROLE_KEYWORDS) as [AgentRole, string[]][]) {
    const score = keywords.filter((kw) => lower.includes(kw)).length;
    if (score > bestScore) {
      bestScore = score;
      best = role;
    }
  }

  return best;
}

/**
 * Dispatches a task to the appropriate Ministry agent.
 * Pass an explicit role to override inference.
 */
export async function dispatch(
  input: string,
  options?: {
    role?: AgentRole;
    context?: Record<string, unknown>;
  }
): Promise<AgentResult> {
  const role = options?.role ?? inferRole(input);
  const context = options?.context;

  switch (role) {
    case "ceo":
      return runCEOAgent(input, context);
    case "sales":
      return runSalesAgent(input, context);
    case "weddingDirector":
      return runWeddingDirectorAgent(input, context);
    case "operations":
      return runOperationsAgent(input, context);
    case "content":
      return runContentAgent(input, context);
    case "finance":
      return runFinanceAgent(input, context);
  }
}

/**
 * Runs all Ministry agents in parallel and returns their combined results.
 * Use for multi-perspective analysis (e.g. new client intake).
 */
export async function dispatchToAll(
  input: string,
  context?: Record<string, unknown>
): Promise<AgentResult[]> {
  const roles: AgentRole[] = ["sales", "weddingDirector", "operations", "finance", "content"];
  return Promise.all(roles.map((role) => dispatch(input, { role, context })));
}
