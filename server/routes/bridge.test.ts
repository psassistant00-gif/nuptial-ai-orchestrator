import { describe, it, expect, beforeAll } from "vitest";
import express from "express";
import request from "supertest";
import { storage } from "../storage";
import { requireServiceAuth } from "../middleware/serviceAuth";
import {
  bridgeRouter,
  amountDue,
  isOverduePayment,
  isAgingProposal,
  isUntouchedHotLead,
  daysSince,
} from "./bridge";
import type { BudgetItem } from "@shared/schema";

const TEST_TOKEN = "test-token-0123456789abcdef";

function makeApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/bridge", requireServiceAuth, bridgeRouter);
  return app;
}

const NOW = new Date();
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 24 * 60 * 60 * 1000);
const isoDaysAgo = (n: number) => daysAgo(n).toISOString().slice(0, 10);

let weddingId: number;

beforeAll(async () => {
  process.env.HERMES_SERVICE_TOKEN = TEST_TOKEN;

  // Without DATABASE_URL the storage singleton is MemStorage — deterministic.
  const wedding = await storage.createWedding({
    title: "Test Wedding",
    groomName: "G",
    brideName: "B",
    startDate: isoDaysAgo(-20), // 20 days in the future
    endDate: isoDaysAgo(-22),
    venue: "Test Venue",
    status: "planning",
  });
  weddingId = wedding.id;

  await storage.createBudgetItem({
    weddingId,
    category: "venue",
    description: "Venue advance",
    estimatedCost: 500000,
    paidAmount: 100000,
    paymentStatus: "partial",
    paymentDueDate: isoDaysAgo(10),
  });

  await storage.createLead({
    clientName: "Hot Lead Client",
    currentStage: "Follow-Up",
    status: "active",
    probability: "0.8",
    expectedRevenue: "2000000",
    expectedWeightedProfit: "400000",
    proposalSentAt: daysAgo(12),
    lastContactDate: daysAgo(6),
  });

  await storage.createTask({
    weddingId,
    title: "Overdue high task",
    priority: "high",
    status: "pending",
    dueDate: isoDaysAgo(3),
  });

  await storage.createAgentAction({
    name: "Draft client follow-up",
    level: "client_message",
    riskScore: 7,
    entityType: "lead",
    entityId: "test-lead",
    payload: {},
    status: "pending",
  });
});

describe("service auth", () => {
  it("rejects requests without a token", async () => {
    const res = await request(makeApp()).get("/api/bridge/health");
    expect(res.status).toBe(401);
  });

  it("rejects requests with a wrong token", async () => {
    const res = await request(makeApp())
      .get("/api/bridge/health")
      .set("Authorization", "Bearer wrong-token");
    expect(res.status).toBe(401);
    expect(JSON.stringify(res.body)).not.toContain(TEST_TOKEN);
  });

  it("returns 404 when no token is configured (fail closed)", async () => {
    const saved = process.env.HERMES_SERVICE_TOKEN;
    delete process.env.HERMES_SERVICE_TOKEN;
    const res = await request(makeApp())
      .get("/api/bridge/health")
      .set("Authorization", `Bearer ${TEST_TOKEN}`);
    expect(res.status).toBe(404);
    process.env.HERMES_SERVICE_TOKEN = saved;
  });

  it("accepts the correct token", async () => {
    const res = await request(makeApp())
      .get("/api/bridge/health")
      .set("Authorization", `Bearer ${TEST_TOKEN}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.storage).toBe("memory");
  });
});

describe("founder brief", () => {
  it("returns every section with correct aggregates", async () => {
    const res = await request(makeApp())
      .get("/api/bridge/founder-brief")
      .set("Authorization", `Bearer ${TEST_TOKEN}`);
    expect(res.status).toBe(200);

    const brief = res.body;
    expect(brief.source).toBe("wedding-os-bridge");

    // Overdue payment: 500000 estimated - 100000 paid = 400000 due
    expect(brief.revenueAtRisk.totalOverdueAmount).toBe(400000);
    expect(brief.revenueAtRisk.overduePayments[0]).toMatchObject({
      weddingTitle: "Test Wedding",
      amountDue: 400000,
    });
    expect(brief.revenueAtRisk.overduePayments[0].daysOverdue).toBeGreaterThanOrEqual(9);

    // Aging proposal + untouched hot lead are the same seeded lead
    expect(brief.proposalFollowUps.some((p: any) => p.clientName === "Hot Lead Client")).toBe(true);
    expect(
      brief.revenueAtRisk.untouchedHotLeads.some((l: any) => l.clientName === "Hot Lead Client"),
    ).toBe(true);

    // Pending agent action surfaces in the decision queue
    expect(
      brief.foundersDecisionQueue.some((a: any) => a.name === "Draft client follow-up"),
    ).toBe(true);

    // Overdue task appears in blockers and top 5
    expect(brief.blockers.some((b: any) => b.title === "Overdue high task")).toBe(true);
    expect(brief.todaysTop5.some((t: any) => t.title === "Overdue high task")).toBe(true);

    expect(typeof brief.highestLeverageAction).toBe("string");
    expect(brief.highestLeverageAction).toContain("4,00,000");
  });
});

describe("threshold helpers", () => {
  const base: BudgetItem = {
    id: 1,
    weddingId: 1,
    vendorId: null,
    eventId: null,
    category: "venue",
    description: "x",
    estimatedCost: 1000,
    actualCost: null,
    paidAmount: 250,
    status: "pending",
    paymentDueDate: isoDaysAgo(2),
    paymentStatus: "partial",
    notes: null,
    createdAt: null,
  };

  it("computes amount due from actual over estimated", () => {
    expect(amountDue(base)).toBe(750);
    expect(amountDue({ ...base, actualCost: 2000 })).toBe(1750);
    expect(amountDue({ ...base, paidAmount: 5000 })).toBe(0);
  });

  it("flags overdue payments only when dated, unpaid, and past due", () => {
    expect(isOverduePayment(base, NOW)).toBe(true);
    expect(isOverduePayment({ ...base, paymentStatus: "paid" }, NOW)).toBe(false);
    expect(isOverduePayment({ ...base, paymentDueDate: null }, NOW)).toBe(false);
    expect(isOverduePayment({ ...base, paymentDueDate: isoDaysAgo(-5) }, NOW)).toBe(false);
  });

  it("ages proposals and hot leads by threshold", () => {
    const lead: any = {
      clientName: "L",
      status: "active",
      currentStage: "Proposal Sent",
      probability: "0.7",
      proposalSentAt: daysAgo(6),
      lastContactDate: daysAgo(4),
    };
    expect(isAgingProposal(lead, NOW)).toBe(true);
    expect(isAgingProposal({ ...lead, proposalSentAt: daysAgo(2) }, NOW)).toBe(false);
    expect(isAgingProposal({ ...lead, currentStage: "Won" }, NOW)).toBe(false);
    expect(isUntouchedHotLead(lead, NOW)).toBe(true);
    expect(isUntouchedHotLead({ ...lead, probability: "0.3" }, NOW)).toBe(false);
    expect(isUntouchedHotLead({ ...lead, lastContactDate: daysAgo(1) }, NOW)).toBe(false);
  });

  it("computes day deltas", () => {
    expect(daysSince(daysAgo(3), NOW)).toBe(3);
    expect(daysSince(null, NOW)).toBeNull();
  });
});
