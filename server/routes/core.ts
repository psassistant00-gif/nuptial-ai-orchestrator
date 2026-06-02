import type { Express, Request } from "express";
import bcrypt from "bcryptjs";
import { PSPLSheetsIntegration } from "../pspl-sheets-integration";
import {
  insertBudgetItemSchema,
  insertEventSchema,
  insertFileSchema,
  insertGuestSchema,
  insertLeadsPipelineSchema,
  insertPnlEntrySchema,
  insertTaskSchema,
  insertUserSchema,
  insertVendorSchema,
  insertWeddingSchema,
  type InsertActivityLog,
} from "@shared/schema";
import { storage } from "../storage";
import { requireAuth, requirePermission, requireWeddingAccess } from "../middleware/auth";
import {
  toFileDto,
  toGuestDto,
  toLeadDto,
  toTaskDto,
  toVendorDto,
  toWeddingDto,
} from "../dto";

function optionalNumber(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function compactPayload<T extends Record<string, unknown>>(payload: T): Partial<T> {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined)) as Partial<T>;
}

function optionalDate(value: unknown) {
  if (value === undefined || value === null || value === "") return value === null ? null : undefined;
  if (value instanceof Date) return value;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function optionalCurrency(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(String(value).replace(/[₹,\s]/g, ""));
  return Number.isFinite(parsed) ? String(parsed) : undefined;
}

function numericCurrency(value: unknown) {
  const normalized = optionalCurrency(value);
  if (normalized === undefined) return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeProbability(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return undefined;
  return parsed > 1 ? parsed / 100 : parsed;
}

function getActorUserId(req: Request) {
  return optionalNumber(req.user?.id) ?? null;
}

async function writeActivity(req: Request, log: Omit<InsertActivityLog, "actorUserId">) {
  await storage.createActivityLog({
    ...log,
    actorUserId: getActorUserId(req),
  });
}

function normalizeGuestPayload(body: any, weddingId?: number) {
  const resolvedWeddingId = optionalNumber(weddingId ?? body.weddingId ?? body.wedding_id);
  const extraNotes = [
    body.relationship ? `Relationship: ${body.relationship}` : "",
    body.side ? `Side: ${body.side}` : "",
    body.accommodationNeeded !== undefined ? `Accommodation needed: ${body.accommodationNeeded ? "yes" : "no"}` : "",
    body.accommodation_needed !== undefined ? `Accommodation needed: ${body.accommodation_needed ? "yes" : "no"}` : "",
    body.notes || "",
  ].filter(Boolean).join("\n");

  return compactPayload({
    ...body,
    ...(resolvedWeddingId ? { weddingId: resolvedWeddingId } : {}),
    rsvpStatus: body.rsvpStatus ?? body.rsvp_status,
    dietaryPreferences: body.dietaryPreferences ?? body.dietary_preferences,
    familySize: optionalNumber(body.familySize ?? body.family_size),
    notes: extraNotes || body.notes,
  });
}

function normalizeVendorPayload(body: any) {
  return compactPayload({
    ...body,
    contactPerson: body.contactPerson ?? body.contact_person,
    reliabilityNotes: body.reliabilityNotes ?? body.reliability_notes,
    notes: [
      body.website ? `Website: ${body.website}` : "",
      body.rating ? `Rating: ${body.rating}/5` : "",
      body.budgetRange ? `Budget range: ${body.budgetRange}` : body.budget_range ? `Budget range: ${body.budget_range}` : "",
      body.services ? `Services: ${body.services}` : "",
      body.notes || "",
    ].filter(Boolean).join("\n") || body.notes,
  });
}

function normalizeTaskPayload(body: any, weddingId?: number) {
  const resolvedWeddingId = optionalNumber(weddingId ?? body.weddingId ?? body.wedding_id);
  return compactPayload({
    ...body,
    ...(resolvedWeddingId ? { weddingId: resolvedWeddingId } : {}),
    eventId: optionalNumber(body.eventId ?? body.event_id),
    assignedTo: optionalNumber(body.assignedTo ?? body.assigned_to),
    dueDate: body.dueDate ?? body.due_date,
    notes: [
      body.category ? `Category: ${body.category}` : "",
      body.estimatedHours ? `Estimated hours: ${body.estimatedHours}` : body.estimated_hours ? `Estimated hours: ${body.estimated_hours}` : "",
      body.notes || "",
    ].filter(Boolean).join("\n") || body.notes,
  });
}

function stripLeadUiPayload(body: any, includeProfit = false) {
  const {
    venue,
    quoteValue,
    clientBudget,
    nextAction,
    nextActionDate,
    eventDates,
    expectedRevenue,
    estimatedCost,
    expectedProfitAmount,
    expectedProfitPercentage,
    expectedWeightedProfit,
    profitMode,
    profitNotes,
    owner,
    proposalSentAt,
    wonLostReason,
    clientPreference,
    communicationPreference,
    decisionMaker,
    importantNotes,
    riskNotes,
    ...leadPayload
  } = body;

  const eventDatesProvided = Array.isArray(eventDates);
  const normalizedEventDates = eventDatesProvided
    ? eventDates
      .filter((item) => item && (item.functionName || item.function_name || item.date || item.time || item.venue || item.notes))
      .map((item) => ({
        function_name: item.functionName || item.function_name || "",
        date: item.date || "",
        time: item.time || "",
        venue: item.venue || "",
        notes: item.notes || "",
      }))
    : [];

  const operationalNotes = [
    venue ? `Venue: ${venue}` : "",
    optionalCurrency(clientBudget) ? `Client budget: ₹${optionalCurrency(clientBudget)}` : "",
    optionalCurrency(quoteValue) ? `Quote value: ₹${optionalCurrency(quoteValue)}` : "",
    nextAction ? `Next action: ${nextAction}` : "",
    nextActionDate ? `Next action date: ${nextActionDate}` : "",
  ].filter(Boolean);
  const budgetEstimate = optionalCurrency(leadPayload.budgetEstimate) ?? optionalCurrency(quoteValue) ?? optionalCurrency(clientBudget);
  const probabilityValue = normalizeProbability(leadPayload.probability);
  const probability = probabilityValue === undefined ? undefined : String(probabilityValue);
  const revenueNumber = numericCurrency(expectedRevenue) ?? numericCurrency(quoteValue) ?? numericCurrency(leadPayload.budgetEstimate) ?? numericCurrency(clientBudget);
  const costNumber = numericCurrency(estimatedCost);
  const manualProfitNumber = numericCurrency(expectedProfitAmount);
  const resolvedProfitMode = profitMode === "auto" ? "auto" : "manual";
  const profitAmountNumber = includeProfit
    ? resolvedProfitMode === "auto"
      ? revenueNumber !== undefined && costNumber !== undefined
        ? revenueNumber - costNumber
        : manualProfitNumber
      : manualProfitNumber ?? (revenueNumber !== undefined && costNumber !== undefined ? revenueNumber - costNumber : undefined)
    : undefined;
  const profitPercentageNumber = includeProfit && revenueNumber && profitAmountNumber !== undefined
    ? (profitAmountNumber / revenueNumber) * 100
    : numericCurrency(expectedProfitPercentage);
  const weightedProfitNumber = includeProfit && profitAmountNumber !== undefined && probabilityValue !== undefined
    ? profitAmountNumber * probabilityValue
    : numericCurrency(expectedWeightedProfit);

  return {
    leadPayload: compactPayload({
      clientName: typeof leadPayload.clientName === "string" ? leadPayload.clientName.trim() : leadPayload.clientName,
      contactEmail: leadPayload.contactEmail,
      contactPhone: leadPayload.contactPhone,
      eventType: typeof leadPayload.eventType === "string" ? leadPayload.eventType.trim() : leadPayload.eventType,
      source: leadPayload.source,
      currentStage: leadPayload.currentStage,
      status: leadPayload.status,
      assignedPlanner: optionalNumber(leadPayload.assignedPlanner),
      owner: typeof owner === "string" ? owner.trim() || null : undefined,
      proposalSentAt: optionalDate(proposalSentAt),
      wonLostReason: typeof wonLostReason === "string" ? wonLostReason.trim() || null : undefined,
      clientPreference: typeof clientPreference === "string" ? clientPreference.trim() || null : undefined,
      communicationPreference: typeof communicationPreference === "string" ? communicationPreference.trim() || null : undefined,
      decisionMaker: typeof decisionMaker === "string" ? decisionMaker.trim() || null : undefined,
      importantNotes: typeof importantNotes === "string" ? importantNotes.trim() || null : undefined,
      riskNotes: typeof riskNotes === "string" ? riskNotes.trim() || null : undefined,
      eventDates: eventDatesProvided ? normalizedEventDates.length > 0 ? normalizedEventDates : null : undefined,
      budgetEstimate,
      probability,
      ...(includeProfit ? {
        expectedRevenue: revenueNumber === undefined ? undefined : String(revenueNumber),
        estimatedCost: costNumber === undefined ? null : String(costNumber),
        expectedProfitAmount: profitAmountNumber === undefined ? null : String(profitAmountNumber),
        expectedProfitPercentage: profitPercentageNumber === undefined ? null : String(profitPercentageNumber),
        expectedWeightedProfit: weightedProfitNumber === undefined ? null : String(weightedProfitNumber),
        profitMode: resolvedProfitMode,
        profitNotes: typeof profitNotes === "string" ? profitNotes.trim() || null : null,
      } : {}),
      eventDate: leadPayload.eventDate || null,
      lastContactDate: optionalDate(leadPayload.lastContactDate),
      nextFollowUpDate: optionalDate(leadPayload.nextFollowUpDate || nextActionDate),
      notes: [
        leadPayload.notes || "",
        operationalNotes.length > 0 ? `PSPL operational fields:\n${operationalNotes.join("\n")}` : "",
      ].filter(Boolean).join("\n\n") || null,
      updatedAt: new Date(),
    }),
    nextAction: typeof nextAction === "string" ? nextAction.trim() : "",
    nextActionDate: typeof nextActionDate === "string" ? nextActionDate : "",
  };
}

function getCoupleNames(clientName: string) {
  const parts = clientName.split(/\s*&\s*|\s+and\s+/i).map((part) => part.trim()).filter(Boolean);
  return {
    brideName: parts[0] || clientName,
    groomName: parts[1] || "TBD",
  };
}

async function findWeddingForLead(clientName: string) {
  const { brideName, groomName } = getCoupleNames(clientName);
  const weddings = await storage.getWeddings();
  return weddings.find((wedding) =>
    wedding.title.toLowerCase().includes(clientName.toLowerCase()) ||
    (wedding.brideName.toLowerCase() === brideName.toLowerCase() && wedding.groomName.toLowerCase() === groomName.toLowerCase())
  );
}

async function ensureWeddingForLead(req: Request, clientName: string, eventType?: string | null, venue?: string | null, eventDate?: string | null) {
  const existing = await findWeddingForLead(clientName);
  if (existing) return existing;

  const { brideName, groomName } = getCoupleNames(clientName);
  const wedding = await storage.createWedding({
    title: `${clientName}${eventType ? ` ${eventType}` : ""}`,
    brideName,
    groomName,
    startDate: eventDate || "2026-12-31",
    endDate: eventDate || "2026-12-31",
    venue: venue || "TBD",
    totalGuests: 0,
    status: "planning",
    plannerId: null,
    clientId: null,
  });

  await writeActivity(req, {
    action: "created",
    entityType: "wedding",
    entityId: String(wedding.id),
    weddingId: wedding.id,
    before: null,
    after: wedding,
    metadata: { source: "lead-next-action" },
  });

  return wedding;
}

async function ensureLeadNextActionTask(req: Request, lead: any, nextAction: string, nextActionDate?: string, venue?: string | null) {
  if (!nextAction) return null;
  const wedding = await ensureWeddingForLead(req, lead.clientName, lead.eventType, venue, lead.eventDate);
  const existingTasks = await storage.getTasksByWedding(wedding.id);
  const leadTaskMarker = `[lead:${lead.id}]`;
  const legacyDescription = `Lead next action for ${lead.clientName}`;
  const existing = existingTasks.find((task) =>
    task.description?.includes(leadTaskMarker) ||
    (
      task.title.trim().toLowerCase() === nextAction.trim().toLowerCase() &&
      task.description?.toLowerCase().includes(legacyDescription.toLowerCase())
    )
  );
  if (existing) {
    const updated = await storage.updateTask(existing.id, {
      title: nextAction,
      dueDate: nextActionDate || existing.dueDate,
      description: existing.description?.includes(leadTaskMarker)
        ? existing.description
        : `${legacyDescription}\n${leadTaskMarker}`,
    });
    await writeActivity(req, {
      action: "updated",
      entityType: "task",
      entityId: String(existing.id),
      weddingId: wedding.id,
      before: existing,
      after: updated || existing,
      metadata: { source: "lead-next-action", leadId: lead.id },
    });
    return updated || existing;
  }

  const task = await storage.createTask({
    weddingId: wedding.id,
    title: nextAction,
    description: `${legacyDescription}\n${leadTaskMarker}`,
    priority: "medium",
    status: "pending",
    dueDate: nextActionDate || null,
    eventId: null,
    assignedTo: null,
  });

  await writeActivity(req, {
    action: "created",
    entityType: "task",
    entityId: String(task.id),
    weddingId: wedding.id,
    before: null,
    after: task,
    metadata: { source: "lead-next-action", leadId: lead.id },
  });

  return task;
}

function summarizeLeadActivity(before: any | null, after: any | null, nextAction?: string, nextActionDate?: string) {
  return compactPayload({
    stageChanged: before && after && before.currentStage !== after.currentStage
      ? { from: before.currentStage ?? null, to: after.currentStage ?? null }
      : undefined,
    statusChanged: before && after && before.status !== after.status
      ? { from: before.status ?? null, to: after.status ?? null }
      : undefined,
    followUpDateChanged: before && after && String(before.nextFollowUpDate ?? "") !== String(after.nextFollowUpDate ?? "")
      ? { from: before.nextFollowUpDate ?? null, to: after.nextFollowUpDate ?? null }
      : undefined,
    nextActionUpdated: nextAction
      ? { nextAction, nextActionDate: nextActionDate || null }
      : undefined,
  });
}

function makeProfilePasswordSeed(email: string) {
  return `profile-only:${email}:${Date.now()}:${Math.random()}`;
}

export function registerCoreRoutes(app: Express) {
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password, name, email, role } = req.body;
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) return res.status(400).json({ message: "User already exists" });

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({ username, password: hashedPassword, name, email, role });
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Registration failed" });
    }
  });

  app.post("/api/users", requireAuth, requirePermission("users:write"), async (req, res) => {
    try {
      const email = String(req.body.email || "").trim().toLowerCase();
      const name = String(req.body.name || "").trim();
      const role = req.body.role || "client";

      if (!email || !name) {
        return res.status(400).json({ message: "Name and email are required" });
      }

      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(200).json({ ...existing, password: undefined });
      }

      const password = await bcrypt.hash(makeProfilePasswordSeed(email), 10);
      const user = await storage.createUser(insertUserSchema.parse({
        username: email,
        email,
        name,
        role,
        password,
      }));

      res.status(201).json({ ...user, password: undefined });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid user data" });
    }
  });

  app.get("/api/weddings", requireAuth, requirePermission("weddings:read"), async (_req, res) => {
    const weddings = await storage.getWeddings();
    res.json(weddings.map(toWeddingDto));
  });

  app.get("/api/weddings/:id", requireAuth, requirePermission("weddings:read"), requireWeddingAccess("id"), async (req, res) => {
    const wedding = await storage.getWedding(Number(req.params.id));
    if (!wedding) return res.status(404).json({ message: "Wedding not found" });
    res.json(toWeddingDto(wedding));
  });

  app.post("/api/weddings", requireAuth, requirePermission("weddings:write"), async (req, res) => {
    try {
      const wedding = await storage.createWedding(insertWeddingSchema.parse(req.body));
      await writeActivity(req, {
        action: "created",
        entityType: "wedding",
        entityId: String(wedding.id),
        weddingId: wedding.id,
        before: null,
        after: wedding,
        metadata: null,
      });
      res.status(201).json(toWeddingDto(wedding));
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid wedding data" });
    }
  });

  app.patch("/api/weddings/:id", requireAuth, requirePermission("weddings:write"), requireWeddingAccess("id"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getWedding(id);
    if (!before) return res.status(404).json({ message: "Wedding not found" });
    const updated = await storage.updateWedding(id, req.body);
    await writeActivity(req, {
      action: "updated",
      entityType: "wedding",
      entityId: String(id),
      weddingId: id,
      before,
      after: updated,
      metadata: null,
    });
    res.json(toWeddingDto(updated!));
  });

  app.post("/api/weddings/:id/client", requireAuth, requirePermission("weddings:write"), requireWeddingAccess("id"), async (req, res) => {
    try {
      const id = Number(req.params.id);
      const before = await storage.getWedding(id);
      if (!before) return res.status(404).json({ message: "Wedding not found" });

      const email = String(req.body.email || "").trim().toLowerCase();
      const name = String(req.body.name || "").trim();
      if (!email || !name) {
        return res.status(400).json({ message: "Client name and email are required" });
      }

      const existing = await storage.getUserByEmail(email);
      const client = existing ?? await storage.createUser(insertUserSchema.parse({
        username: email,
        email,
        name,
        role: "client",
        password: await bcrypt.hash(makeProfilePasswordSeed(email), 10),
      }));

      const updated = await storage.updateWedding(id, { clientId: client.id });
      await writeActivity(req, {
        action: "client_assigned",
        entityType: "wedding",
        entityId: String(id),
        weddingId: id,
        before,
        after: updated,
        metadata: { clientUserId: client.id, clientEmail: client.email },
      });

      res.json({
        wedding: toWeddingDto(updated!),
        client: { id: client.id, name: client.name, email: client.email, role: client.role },
      });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Client assignment failed" });
    }
  });

  app.patch("/api/weddings/:id/archive", requireAuth, requirePermission("weddings:write"), requireWeddingAccess("id"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getWedding(id);
    if (!before) return res.status(404).json({ message: "Wedding not found" });
    const updated = await storage.updateWedding(id, { status: "archived" });
    await writeActivity(req, {
      action: "archived",
      entityType: "wedding",
      entityId: String(id),
      weddingId: id,
      before,
      after: updated,
      metadata: null,
    });
    res.json(toWeddingDto(updated!));
  });

  app.get("/api/guests", requireAuth, requirePermission("guests:read"), async (_req, res) => {
    const guests = await storage.getGuests();
    res.json(guests.map(toGuestDto));
  });

  app.get("/api/weddings/:weddingId/guests", requireAuth, requirePermission("guests:read"), requireWeddingAccess(), async (req, res) => {
    const guests = await storage.getGuestsByWedding(Number(req.params.weddingId));
    res.json(guests.map(toGuestDto));
  });

  app.post("/api/guests", requireAuth, requirePermission("guests:write"), async (req, res) => {
    return createGuest(req, res);
  });

  app.post("/api/weddings/:weddingId/guests", requireAuth, requirePermission("guests:write"), requireWeddingAccess(), async (req, res) => {
    return createGuest(req, res, Number(req.params.weddingId));
  });

  async function createGuest(req: Request, res: any, weddingId?: number) {
    try {
      const payload = normalizeGuestPayload(req.body, weddingId);
      const guest = await storage.createGuest(insertGuestSchema.parse(payload));
      await writeActivity(req, {
        action: "created",
        entityType: "guest",
        entityId: String(guest.id),
        weddingId: guest.weddingId,
        before: null,
        after: guest,
        metadata: null,
      });
      res.status(201).json(toGuestDto(guest));
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid guest data" });
    }
  }

  app.patch("/api/guests/:id", requireAuth, requirePermission("guests:write"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getGuest(id);
    if (!before) return res.status(404).json({ message: "Guest not found" });
    const updated = await storage.updateGuest(id, normalizeGuestPayload(req.body, before.weddingId));
    await writeActivity(req, {
      action: "updated",
      entityType: "guest",
      entityId: String(id),
      weddingId: before.weddingId,
      before,
      after: updated,
      metadata: null,
    });
    res.json(toGuestDto(updated!));
  });

  app.delete("/api/guests/:id", requireAuth, requirePermission("guests:write"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getGuest(id);
    if (!before) return res.status(404).json({ message: "Guest not found" });
    await storage.deleteGuest(id);
    await writeActivity(req, {
      action: "deleted",
      entityType: "guest",
      entityId: String(id),
      weddingId: before.weddingId,
      before,
      after: null,
      metadata: null,
    });
    res.status(204).send();
  });

  app.get("/api/tasks", requireAuth, requirePermission("tasks:read"), async (_req, res) => {
    const tasks = await storage.getTasks();
    res.json(tasks.map(toTaskDto));
  });

  app.get("/api/weddings/:weddingId/tasks", requireAuth, requirePermission("tasks:read"), requireWeddingAccess(), async (req, res) => {
    const tasks = await storage.getTasksByWedding(Number(req.params.weddingId));
    res.json(tasks.map(toTaskDto));
  });

  app.post("/api/tasks", requireAuth, requirePermission("tasks:write"), async (req, res) => {
    return createTask(req, res);
  });

  app.post("/api/weddings/:weddingId/tasks", requireAuth, requirePermission("tasks:write"), requireWeddingAccess(), async (req, res) => {
    return createTask(req, res, Number(req.params.weddingId));
  });

  async function createTask(req: Request, res: any, weddingId?: number) {
    try {
      const task = await storage.createTask(insertTaskSchema.parse(normalizeTaskPayload(req.body, weddingId)));
      await writeActivity(req, {
        action: "created",
        entityType: "task",
        entityId: String(task.id),
        weddingId: task.weddingId,
        before: null,
        after: task,
        metadata: null,
      });
      res.status(201).json(toTaskDto(task));
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid task data" });
    }
  }

  app.patch("/api/tasks/:id", requireAuth, requirePermission("tasks:write"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getTask(id);
    if (!before) return res.status(404).json({ message: "Task not found" });
    const updated = await storage.updateTask(id, normalizeTaskPayload(req.body, before.weddingId));
    await writeActivity(req, {
      action: "updated",
      entityType: "task",
      entityId: String(id),
      weddingId: before.weddingId,
      before,
      after: updated,
      metadata: null,
    });
    res.json(toTaskDto(updated!));
  });

  app.delete("/api/tasks/:id", requireAuth, requirePermission("tasks:write"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getTask(id);
    if (!before) return res.status(404).json({ message: "Task not found" });
    await storage.deleteTask(id);
    await writeActivity(req, {
      action: "deleted",
      entityType: "task",
      entityId: String(id),
      weddingId: before.weddingId,
      before,
      after: null,
      metadata: null,
    });
    res.status(204).send();
  });

  app.get("/api/vendors", requireAuth, requirePermission("vendors:read"), async (_req, res) => {
    const vendors = await storage.getVendors();
    res.json(vendors.map(toVendorDto));
  });

  app.get("/api/weddings/:weddingId/vendors", requireAuth, requirePermission("vendors:read"), requireWeddingAccess(), async (req, res) => {
    const vendors = await storage.getVendorsByWedding(Number(req.params.weddingId));
    res.json(vendors.map(toVendorDto));
  });

  app.post("/api/vendors", requireAuth, requirePermission("vendors:write"), async (req, res) => {
    return createVendor(req, res);
  });

  app.post("/api/weddings/:weddingId/vendors", requireAuth, requirePermission("vendors:write"), requireWeddingAccess(), async (req, res) => {
    return createVendor(req, res, Number(req.params.weddingId));
  });

  async function createVendor(req: Request, res: any, weddingId?: number) {
    try {
      const vendor = await storage.createVendor(insertVendorSchema.parse(normalizeVendorPayload(req.body)));
      if (weddingId) await storage.assignVendorToWedding(weddingId, vendor.id);
      await writeActivity(req, {
        action: "created",
        entityType: "vendor",
        entityId: String(vendor.id),
        weddingId: weddingId ?? null,
        before: null,
        after: vendor,
        metadata: weddingId ? { assignedToWedding: true } : null,
      });
      res.status(201).json(toVendorDto(vendor));
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid vendor data" });
    }
  }

  app.patch("/api/vendors/:id", requireAuth, requirePermission("vendors:write"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getVendor(id);
    if (!before) return res.status(404).json({ message: "Vendor not found" });
    const updated = await storage.updateVendor(id, normalizeVendorPayload(req.body));
    await writeActivity(req, {
      action: "updated",
      entityType: "vendor",
      entityId: String(id),
      weddingId: optionalNumber(req.body.weddingId) ?? null,
      before,
      after: updated,
      metadata: null,
    });
    res.json(toVendorDto(updated!));
  });

  app.delete("/api/vendors/:id", requireAuth, requirePermission("vendors:write"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getVendor(id);
    if (!before) return res.status(404).json({ message: "Vendor not found" });
    await storage.deleteVendor(id);
    await writeActivity(req, {
      action: "deleted",
      entityType: "vendor",
      entityId: String(id),
      weddingId: optionalNumber(req.body?.weddingId) ?? null,
      before,
      after: null,
      metadata: null,
    });
    res.status(204).send();
  });

  app.get("/api/weddings/:weddingId/activity", requireAuth, requirePermission("activity:read"), requireWeddingAccess(), async (req, res) => {
    const logs = await storage.getActivityLogsByWedding(Number(req.params.weddingId));
    res.json(logs);
  });

  app.get("/api/activity/recent", requireAuth, requirePermission("activity:read"), async (req, res) => {
    const limit = optionalNumber(req.query.limit) ?? 50;
    res.json(await storage.getRecentActivityLogs(limit));
  });

  app.get("/api/activity/:entityType/:entityId", requireAuth, requirePermission("activity:read"), async (req, res) => {
    res.json(await storage.getActivityLogsByEntity(req.params.entityType, req.params.entityId));
  });

  app.get("/api/weddings/:weddingId/events", requireAuth, requirePermission("weddings:read"), requireWeddingAccess(), async (req, res) => {
    res.json(await storage.getEventsByWedding(Number(req.params.weddingId)));
  });

  app.post("/api/weddings/:weddingId/events", requireAuth, requirePermission("weddings:write"), requireWeddingAccess(), async (req, res) => {
    try {
      const event = await storage.createEvent(insertEventSchema.parse({ ...req.body, weddingId: Number(req.params.weddingId) }));
      await writeActivity(req, {
        action: "created",
        entityType: "event",
        entityId: String(event.id),
        weddingId: event.weddingId,
        before: null,
        after: event,
        metadata: null,
      });
      res.status(201).json(event);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid event data" });
    }
  });

  app.patch("/api/events/:id", requireAuth, requirePermission("weddings:write"), async (req, res) => {
    const id = Number(req.params.id);
    const before = await storage.getEvent(id);
    if (!before) return res.status(404).json({ message: "Event not found" });
    const updated = await storage.updateEvent(id, req.body);
    await writeActivity(req, {
      action: "updated",
      entityType: "event",
      entityId: String(id),
      weddingId: before.weddingId,
      before,
      after: updated,
      metadata: null,
    });
    res.json(updated);
  });

  app.get("/api/weddings/:weddingId/files", requireAuth, requirePermission("files:read"), requireWeddingAccess(), async (req, res) => {
    const files = await storage.getFilesByWedding(Number(req.params.weddingId));
    res.json(files.map(toFileDto));
  });

  app.post("/api/weddings/:weddingId/files", requireAuth, requirePermission("files:write"), requireWeddingAccess(), async (req, res) => {
    try {
      const file = await storage.createFile(insertFileSchema.parse({ ...req.body, weddingId: Number(req.params.weddingId) }));
      await writeActivity(req, {
        action: "uploaded",
        entityType: "file",
        entityId: String(file.id),
        weddingId: file.weddingId,
        before: null,
        after: file,
        metadata: null,
      });
      res.status(201).json(toFileDto(file));
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid file data" });
    }
  });

  app.delete("/api/files/:id", requireAuth, requirePermission("files:write"), async (req, res) => {
    const id = Number(req.params.id);
    await storage.deleteFile(id);
    await writeActivity(req, {
      action: "deleted",
      entityType: "file",
      entityId: String(id),
      weddingId: optionalNumber(req.body?.weddingId) ?? null,
      before: null,
      after: null,
      metadata: null,
    });
    res.status(204).send();
  });

  app.get("/api/weddings/:weddingId/budget", requireAuth, requirePermission("budgets:read"), requireWeddingAccess(), async (req, res) => {
    res.json(await storage.getBudgetByWedding(Number(req.params.weddingId)));
  });

  app.post("/api/weddings/:weddingId/budget", requireAuth, requirePermission("budgets:write"), requireWeddingAccess(), async (req, res) => {
    try {
      const item = await storage.createBudgetItem(insertBudgetItemSchema.parse({
        ...req.body,
        weddingId: Number(req.params.weddingId),
        paymentDueDate: req.body.paymentDueDate ?? req.body.payment_due_date,
        paymentStatus: req.body.paymentStatus ?? req.body.payment_status,
      }));
      await writeActivity(req, {
        action: "created",
        entityType: "budget_item",
        entityId: String(item.id),
        weddingId: item.weddingId,
        before: null,
        after: item,
        metadata: null,
      });
      res.status(201).json(item);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid budget data" });
    }
  });

  app.patch("/api/budget/:id", requireAuth, requirePermission("budgets:write"), async (req, res) => {
    const id = Number(req.params.id);
    const updated = await storage.updateBudgetItem(id, {
      ...req.body,
      paymentDueDate: req.body.paymentDueDate ?? req.body.payment_due_date,
      paymentStatus: req.body.paymentStatus ?? req.body.payment_status,
    });
    if (!updated) return res.status(404).json({ message: "Budget item not found" });
    await writeActivity(req, {
      action: "updated",
      entityType: "budget_item",
      entityId: String(id),
      weddingId: updated.weddingId,
      before: null,
      after: updated,
      metadata: null,
    });
    res.json(updated);
  });

  app.get("/api/leads", requireAuth, requirePermission("leads:read"), async (_req, res) => {
    const leads = await storage.getLeads();
    res.json(leads.map((lead) => toLeadDto(lead, { includeProfit: _req.user?.role === "admin" })));
  });

  app.get("/api/leads/:id", requireAuth, requirePermission("leads:read"), async (req, res) => {
    const lead = await storage.getLead(req.params.id);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(toLeadDto(lead, { includeProfit: req.user?.role === "admin" }));
  });

  app.post("/api/leads", requireAuth, requirePermission("leads:write"), async (req, res) => {
    try {
      const { leadPayload, nextAction, nextActionDate } = stripLeadUiPayload(req.body, req.user?.role === "admin");
      const lead = await storage.createLead(insertLeadsPipelineSchema.parse(leadPayload));
      await writeActivity(req, {
        action: "created",
        entityType: "lead",
        entityId: lead.id,
        weddingId: null,
        before: null,
        after: lead,
        metadata: summarizeLeadActivity(null, lead, nextAction, nextActionDate),
      });
      try {
        await ensureLeadNextActionTask(req, lead, nextAction, nextActionDate, req.body.venue);
      } catch (taskError) {
        console.error("[leads] Lead saved, but next-action task sync failed:", taskError);
      }
      res.status(201).json(toLeadDto(lead, { includeProfit: req.user?.role === "admin" }));
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid lead data" });
    }
  });

  app.patch("/api/leads/:id", requireAuth, requirePermission("leads:write"), async (req, res) => {
    try {
      const { leadPayload, nextAction, nextActionDate } = stripLeadUiPayload(req.body, req.user?.role === "admin");
      const beforeLead = await storage.getLead(req.params.id);
      const lead = await storage.updateLead(req.params.id, leadPayload);
      if (!lead) return res.status(404).json({ message: "Lead not found" });
      await writeActivity(req, {
        action: "updated",
        entityType: "lead",
        entityId: lead.id,
        weddingId: null,
        before: beforeLead || null,
        after: lead,
        metadata: summarizeLeadActivity(beforeLead || null, lead, nextAction, nextActionDate),
      });
      try {
        await ensureLeadNextActionTask(req, lead, nextAction, nextActionDate, req.body.venue);
      } catch (taskError) {
        console.error("[leads] Lead updated, but next-action task sync failed:", taskError);
      }
      const refreshedLead = await storage.getLead(req.params.id);
      res.json(toLeadDto(refreshedLead || lead, { includeProfit: req.user?.role === "admin" }));
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid lead update" });
    }
  });

  app.delete("/api/leads/:id", requireAuth, requirePermission("leads:write"), async (req, res) => {
    const beforeLead = await storage.getLead(req.params.id);
    const deleted = await storage.deleteLead(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Lead not found" });
    await writeActivity(req, {
      action: "deleted",
      entityType: "lead",
      entityId: req.params.id,
      weddingId: null,
      before: beforeLead || null,
      after: null,
      metadata: { source: "lead-crud" },
    });
    res.status(204).send();
  });

  app.get("/api/pnl-entries", requireAuth, requirePermission("pnl:read"), async (_req, res) => {
    res.json(await storage.getPnlEntries());
  });

  app.post("/api/pnl-entries", requireAuth, requirePermission("pnl:write"), async (req, res) => {
    try {
      const entry = await storage.createPnlEntry(insertPnlEntrySchema.parse(req.body));
      res.status(201).json(entry);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid P&L entry" });
    }
  });

  app.patch("/api/pnl-entries/:id", requireAuth, requirePermission("pnl:write"), async (req, res) => {
    const entry = await storage.updatePnlEntry(req.params.id, req.body);
    if (!entry) return res.status(404).json({ message: "P&L entry not found" });
    res.json(entry);
  });

  app.delete("/api/pnl-entries/:id", requireAuth, requirePermission("pnl:write"), async (req, res) => {
    const deleted = await storage.deletePnlEntry(req.params.id);
    if (!deleted) return res.status(404).json({ message: "P&L entry not found" });
    res.status(204).send();
  });

  // PSPL Sheets Integration
  app.post("/api/pspl-sheets/sync", requireAuth, async (req, res) => {
    try {
      const psplSync = new PSPLSheetsIntegration(storage as any);
      const isConfigured = await psplSync.isConfigured();
      if (!isConfigured) {
        return res.status(400).json({ error: "PSPL Sheets integration requires Google Service Account credentials" });
      }
      const { operation } = req.body;
      let result;
      switch (operation) {
        case "sync-clients":
          result = await psplSync.syncClientsFromSheet();
          break;
        case "sync-projects":
          result = await psplSync.syncProjectsFromSheet();
          break;
        case "full-sync":
          result = await psplSync.performFullSync();
          break;
        default:
          return res.status(400).json({ error: "Invalid operation. Use: sync-clients, sync-projects, or full-sync" });
      }
      res.json({ success: true, data: result });
    } catch (error: any) {
      console.error("PSPL Sheets sync error:", error);
      res.status(500).json({ error: "PSPL sync operation failed: " + (error?.message ?? "Unknown error") });
    }
  });

  app.get("/api/pspl-sheets/daily-update", requireAuth, async (_req, res) => {
    try {
      const psplSync = new PSPLSheetsIntegration(storage as any);
      const dailyUpdate = await psplSync.generateSolDailyUpdate();
      res.json({ success: true, update: dailyUpdate });
    } catch (error: any) {
      console.error("PSPL daily update error:", error);
      res.status(500).json({ error: "Failed to generate daily update: " + (error?.message ?? "Unknown error") });
    }
  });
}
