import { Router, type Request, type Response } from "express";
import { storage } from "../storage";
import type { BudgetItem, Lead, Task, Wedding, AgentAction } from "@shared/schema";

/**
 * Read-only Hermes bridge (Milestone 1 of docs/HERMES_WEDDING_OS_BRIDGE_PLAN.md).
 * Returns pre-aggregated facts for Hermes briefs. No writes, no AI calls.
 * Mounted behind requireServiceAuth and gated by ENABLE_HERMES_BRIDGE.
 */

// Thresholds — tune here, nowhere else. Days are calendar days; amounts are ₹
// integers as stored in pspl_budget_items.
export const HOT_LEAD_MIN_PROBABILITY = 0.6;
export const HOT_LEAD_UNTOUCHED_DAYS = 3;
export const STALE_CONTACT_DAYS = 7;
export const PROPOSAL_AGING_DAYS = 5;
export const PAYMENT_RISK_WEDDING_WINDOW_DAYS = 60;

const CLOSED_STAGES = new Set(["Won", "Lost"]);
const DAY_MS = 24 * 60 * 60 * 1000;

export function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function toDate(value: unknown): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function daysSince(value: unknown, now: Date): number | null {
  const d = toDate(value);
  if (!d) return null;
  return Math.floor((now.getTime() - d.getTime()) / DAY_MS);
}

export function amountDue(item: BudgetItem): number {
  const cost = item.actualCost ?? item.estimatedCost ?? 0;
  return Math.max(0, cost - (item.paidAmount ?? 0));
}

export function isOverduePayment(item: BudgetItem, now: Date): boolean {
  if (item.paymentStatus === "paid") return false;
  const due = toDate(item.paymentDueDate);
  if (!due) return false;
  return due.getTime() < now.getTime() && amountDue(item) > 0;
}

export function isActiveLead(lead: Lead): boolean {
  if (lead.status === "won" || lead.status === "lost") return false;
  return !CLOSED_STAGES.has(lead.currentStage ?? "");
}

export function isAgingProposal(lead: Lead, now: Date): boolean {
  if (!isActiveLead(lead)) return false;
  const stage = lead.currentStage ?? "";
  if (stage !== "Proposal Sent" && stage !== "Follow-Up") return false;
  const age = daysSince(lead.proposalSentAt, now);
  return age !== null && age > PROPOSAL_AGING_DAYS;
}

export function needsFollowUp(lead: Lead, now: Date): boolean {
  if (!isActiveLead(lead)) return false;
  const followUpDue = toDate(lead.nextFollowUpDate);
  if (followUpDue && followUpDue.getTime() <= now.getTime()) return true;
  const sinceContact = daysSince(lead.lastContactDate, now);
  return sinceContact !== null && sinceContact > STALE_CONTACT_DAYS;
}

export function isUntouchedHotLead(lead: Lead, now: Date): boolean {
  if (!isActiveLead(lead)) return false;
  const probability = toNumber(lead.probability);
  if (probability === null || probability < HOT_LEAD_MIN_PROBABILITY) return false;
  const sinceContact = daysSince(lead.lastContactDate, now);
  return sinceContact === null || sinceContact > HOT_LEAD_UNTOUCHED_DAYS;
}

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

function taskSort(a: Task, b: Task): number {
  const byPriority =
    (PRIORITY_ORDER[a.priority ?? "medium"] ?? 1) - (PRIORITY_ORDER[b.priority ?? "medium"] ?? 1);
  if (byPriority !== 0) return byPriority;
  const aDue = toDate(a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  const bDue = toDate(b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
  return aDue - bDue;
}

// Logs facts about the request only — counts and duration, never row contents
// and never the token.
async function logBridgeRequest(action: string, metadata: Record<string, unknown>) {
  try {
    await storage.createActivityLog({
      actorUserId: null,
      action,
      entityType: "bridge",
      entityId: "hermes",
      metadata,
    });
  } catch {
    // Logging must never break a read.
  }
}

export const bridgeRouter = Router();

bridgeRouter.get("/health", async (_req: Request, res: Response) => {
  const storageMode = process.env.DATABASE_URL ? "postgres" : "memory";
  try {
    await storage.getWeddings();
    return res.json({
      status: "ok",
      storage: storageMode,
      time: new Date().toISOString(),
    });
  } catch {
    return res.status(503).json({ status: "degraded", error: "database_unavailable" });
  }
});

bridgeRouter.get("/founder-brief", async (_req: Request, res: Response) => {
  const startedAt = Date.now();
  const now = new Date();

  let weddings: Wedding[];
  let leads: Lead[];
  let tasks: Task[];
  let pendingActions: AgentAction[];
  let budgetLists: BudgetItem[][];
  try {
    [weddings, leads, tasks, pendingActions] = await Promise.all([
      storage.getWeddings(),
      storage.getLeads(),
      storage.getTasks(),
      storage.getAgentActions({ status: "pending" }),
    ]);
    budgetLists = await Promise.all(weddings.map((w) => storage.getBudgetByWedding(w.id)));
  } catch {
    return res.status(503).json({ error: "database_unavailable" });
  }

  const weddingById = new Map(weddings.map((w) => [w.id, w]));
  const allBudgetItems = budgetLists.flat();

  const overduePayments = allBudgetItems
    .filter((item) => isOverduePayment(item, now))
    .map((item) => ({
      budgetItemId: item.id,
      weddingId: item.weddingId,
      weddingTitle: weddingById.get(item.weddingId)?.title ?? null,
      category: item.category,
      description: item.description,
      amountDue: amountDue(item),
      paymentDueDate: item.paymentDueDate,
      daysOverdue: daysSince(item.paymentDueDate, now),
    }))
    .sort((a, b) => b.amountDue - a.amountDue);

  const totalOverdueAmount = overduePayments.reduce((sum, p) => sum + p.amountDue, 0);

  const agingProposals = leads
    .filter((lead) => isAgingProposal(lead, now))
    .map((lead) => ({
      leadId: lead.id,
      clientName: lead.clientName,
      currentStage: lead.currentStage,
      expectedRevenue: toNumber(lead.expectedRevenue),
      proposalSentAt: lead.proposalSentAt,
      daysSinceProposal: daysSince(lead.proposalSentAt, now),
      owner: lead.owner,
    }))
    .sort((a, b) => (b.expectedRevenue ?? 0) - (a.expectedRevenue ?? 0));

  const untouchedHotLeads = leads
    .filter((lead) => isUntouchedHotLead(lead, now))
    .map((lead) => ({
      leadId: lead.id,
      clientName: lead.clientName,
      probability: toNumber(lead.probability),
      expectedWeightedProfit: toNumber(lead.expectedWeightedProfit),
      lastContactDate: lead.lastContactDate,
      daysSinceContact: daysSince(lead.lastContactDate, now),
    }))
    .sort((a, b) => (b.expectedWeightedProfit ?? 0) - (a.expectedWeightedProfit ?? 0));

  const leadsRequiringAction = leads
    .filter((lead) => needsFollowUp(lead, now))
    .map((lead) => ({
      leadId: lead.id,
      clientName: lead.clientName,
      currentStage: lead.currentStage,
      expectedWeightedProfit: toNumber(lead.expectedWeightedProfit),
      nextFollowUpDate: lead.nextFollowUpDate,
      lastContactDate: lead.lastContactDate,
    }))
    .sort((a, b) => (b.expectedWeightedProfit ?? 0) - (a.expectedWeightedProfit ?? 0))
    .slice(0, 5);

  const clientRisks = [
    ...leads
      .filter((lead) => isActiveLead(lead) && lead.riskNotes?.trim())
      .map((lead) => ({
        source: "lead" as const,
        id: lead.id,
        name: lead.clientName,
        riskNotes: lead.riskNotes,
      })),
    ...weddings
      .filter((w) => w.status !== "completed" && w.riskNotes?.trim())
      .map((w) => ({
        source: "wedding" as const,
        id: String(w.id),
        name: w.title,
        riskNotes: w.riskNotes,
      })),
  ];

  const paymentLinkedWeddingRisks = weddings
    .map((w, index) => {
      const daysOut = (() => {
        const since = daysSince(w.startDate, now);
        return since === null ? null : -since; // future wedding ⇒ positive daysOut
      })();
      const amountUnpaid = (budgetLists[index] ?? []).reduce(
        (sum, item) => sum + amountDue(item),
        0,
      );
      return { wedding: w, daysOut, amountUnpaid };
    })
    .filter(
      ({ wedding, daysOut, amountUnpaid }) =>
        wedding.status !== "completed" &&
        daysOut !== null &&
        daysOut >= 0 &&
        daysOut <= PAYMENT_RISK_WEDDING_WINDOW_DAYS &&
        amountUnpaid > 0,
    )
    .map(({ wedding, daysOut, amountUnpaid }) => ({
      weddingId: wedding.id,
      weddingTitle: wedding.title,
      startDate: wedding.startDate,
      daysToWedding: daysOut,
      amountUnpaid,
    }));

  const openTasks = tasks.filter((t) => t.status !== "completed");
  const todaysTop5 = [...openTasks]
    .sort(taskSort)
    .slice(0, 5)
    .map((t) => ({
      taskId: t.id,
      title: t.title,
      weddingId: t.weddingId,
      weddingTitle: weddingById.get(t.weddingId)?.title ?? null,
      priority: t.priority,
      dueDate: t.dueDate,
      status: t.status,
    }));

  const blockers = openTasks
    .filter((t) => {
      const due = toDate(t.dueDate);
      return due !== null && due.getTime() < now.getTime();
    })
    .map((t) => ({
      taskId: t.id,
      title: t.title,
      weddingId: t.weddingId,
      weddingTitle: weddingById.get(t.weddingId)?.title ?? null,
      dueDate: t.dueDate,
      daysOverdue: daysSince(t.dueDate, now),
    }));

  const foundersDecisionQueue = pendingActions.map((action) => ({
    actionId: action.id,
    name: action.name,
    level: action.level,
    riskScore: action.riskScore,
    entityType: action.entityType,
    createdAt: action.createdAt,
  }));

  const dataQualityWarnings: string[] = [];
  const uncostedItems = allBudgetItems.filter(
    (item) => item.actualCost == null && item.estimatedCost == null,
  );
  if (uncostedItems.length > 0) {
    dataQualityWarnings.push(
      `${uncostedItems.length} budget item(s) have no estimated or actual cost and are excluded from revenue-at-risk totals`,
    );
  }
  const undatedUnpaid = allBudgetItems.filter(
    (item) => item.paymentStatus !== "paid" && !item.paymentDueDate && amountDue(item) > 0,
  );
  if (undatedUnpaid.length > 0) {
    dataQualityWarnings.push(
      `${undatedUnpaid.length} unpaid budget item(s) have no payment due date and cannot be aged`,
    );
  }
  const unpricedProposals = leads.filter(
    (lead) => isAgingProposal(lead, now) && toNumber(lead.expectedRevenue) === null,
  );
  if (unpricedProposals.length > 0) {
    dataQualityWarnings.push(
      `${unpricedProposals.length} aging proposal(s) have no expected revenue recorded`,
    );
  }

  let highestLeverageAction = "No urgent revenue action — review Today's Top 5.";
  if (overduePayments.length > 0) {
    const top = overduePayments[0];
    highestLeverageAction = `Collect ₹${top.amountDue.toLocaleString("en-IN")} (${top.category}) for "${top.weddingTitle ?? "unknown wedding"}" — ${top.daysOverdue} day(s) overdue.`;
  } else if (agingProposals.length > 0) {
    const top = agingProposals[0];
    highestLeverageAction = `Follow up the proposal for ${top.clientName} — ${top.daysSinceProposal} day(s) since sent${top.expectedRevenue ? `, ₹${top.expectedRevenue.toLocaleString("en-IN")} expected` : ""}.`;
  } else if (untouchedHotLeads.length > 0) {
    const top = untouchedHotLeads[0];
    highestLeverageAction = `Contact hot lead ${top.clientName} — no contact for ${top.daysSinceContact ?? "unknown"} day(s).`;
  }

  const brief = {
    generatedAt: now.toISOString(),
    source: "wedding-os-bridge",
    version: 1,
    thresholds: {
      hotLeadMinProbability: HOT_LEAD_MIN_PROBABILITY,
      hotLeadUntouchedDays: HOT_LEAD_UNTOUCHED_DAYS,
      staleContactDays: STALE_CONTACT_DAYS,
      proposalAgingDays: PROPOSAL_AGING_DAYS,
    },
    revenueAtRisk: {
      totalOverdueAmount,
      overduePayments,
      agingProposals,
      untouchedHotLeads,
    },
    paymentsToCollect: overduePayments.slice(0, 5),
    leadsRequiringAction,
    proposalFollowUps: agingProposals,
    clientRisks,
    paymentLinkedWeddingRisks,
    todaysTop5,
    foundersDecisionQueue,
    blockers,
    dataQualityWarnings,
    highestLeverageAction,
  };

  await logBridgeRequest("bridge:founder-brief", {
    actor: "hermes",
    durationMs: Date.now() - startedAt,
    counts: {
      overduePayments: overduePayments.length,
      agingProposals: agingProposals.length,
      untouchedHotLeads: untouchedHotLeads.length,
      pendingDecisions: foundersDecisionQueue.length,
      blockers: blockers.length,
    },
  });

  return res.json(brief);
});
