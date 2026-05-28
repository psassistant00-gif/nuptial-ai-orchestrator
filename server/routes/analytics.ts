import type { Express } from "express";
import { storage } from "../storage";
import { requireAuth, requirePermission } from "../middleware/auth";

function toNumber(value: unknown) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function registerAnalyticsRoutes(app: Express) {
  app.get("/api/analytics/revenue-forecast", requireAuth, requirePermission("pnl:read"), async (req, res) => {
    const leads = await storage.getLeads();
    const activeLeads = leads.filter((lead) => lead.status !== "lost");
    const totalPipeline = activeLeads.reduce((total, lead) => {
      return total + toNumber(lead.budgetEstimate);
    }, 0);
    const weightedPipeline = activeLeads.reduce((total, lead) => {
      return total + toNumber(lead.budgetEstimate) * toNumber(lead.probability);
    }, 0);
    const wonRevenue = leads
      .filter((lead) => lead.status === "won" || lead.currentStage === "Won")
      .reduce((total, lead) => total + toNumber(lead.budgetEstimate), 0);
    const lostRevenue = leads
      .filter((lead) => lead.status === "lost" || lead.currentStage === "Lost")
      .reduce((total, lead) => total + toNumber(lead.budgetEstimate), 0);
    const stageDistribution = leads.reduce<Record<string, number>>((acc, lead) => {
      const stage = lead.currentStage || "Unstaged";
      acc[stage] = (acc[stage] || 0) + 1;
      return acc;
    }, {});
    const expectedProfit = activeLeads.reduce((total, lead) => total + toNumber(lead.expectedProfitAmount), 0);
    const weightedExpectedProfit = activeLeads.reduce((total, lead) => total + toNumber(lead.expectedWeightedProfit), 0);
    const highProfitLeadCount = activeLeads.filter((lead) => toNumber(lead.expectedProfitAmount) >= 500000).length;
    const lowMarginLeadCount = activeLeads.filter((lead) => {
      const revenue = toNumber(lead.expectedRevenue || lead.budgetEstimate);
      const profit = toNumber(lead.expectedProfitAmount);
      return revenue > 0 && profit > 0 && (profit / revenue) * 100 < 15;
    }).length;
    const missingProfitLeadCount = activeLeads.filter((lead) => !lead.expectedProfitAmount).length;
    const includeProfit = req.user?.role === "admin";

    res.json({
      pipelineValue: totalPipeline,
      confirmedRevenue: wonRevenue,
      lostRevenue,
      totalLeads: leads.length,
      activeLeads: activeLeads.length,
      conversionRate: leads.length > 0 ? (leads.filter((lead) => lead.status === "won" || lead.currentStage === "Won").length / leads.length) * 100 : 0,
      stageDistribution,
      activeLeadCount: activeLeads.length,
      totalPipeline,
      weightedPipeline,
      wonRevenue,
      stageBreakdown: stageDistribution,
      ...(includeProfit ? {
        totalExpectedProfit: expectedProfit,
        weightedExpectedProfit,
        highProfitLeadCount,
        lowMarginLeadCount,
        missingProfitLeadCount,
      } : {}),
    });
  });

  app.get("/api/analytics/profit-loss", requireAuth, requirePermission("pnl:read"), async (_req, res) => {
    const entries = await storage.getPnlEntries();
    const revenue = entries.reduce((total, entry) => total + toNumber(entry.revenue), 0);
    const expenses = entries.reduce((total, entry) => total + toNumber(entry.expenses), 0);
    const netProfit = revenue - expenses;

    res.json({
      entryCount: entries.length,
      revenue,
      expenses,
      netProfit,
      profitMargin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
    });
  });
}
