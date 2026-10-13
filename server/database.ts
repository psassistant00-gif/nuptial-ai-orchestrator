import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import {
  users, weddings, events, guests, guestEvents, vendors, weddingVendors,
  tasks, files, leadsPipeline, budgetItems, payments, pnlEntries, activityLogs,
  consultationLeads,
  agentActions,
  psplLeads, paymentSchedule, budgets as budgetsTable, aiNotes,
  type User, type InsertUser, type Wedding, type InsertWedding,
  type Event, type InsertEvent, type Guest, type InsertGuest,
  type Vendor, type InsertVendor, type Task, type InsertTask,
  type File, type InsertFile, type Lead, type InsertLead,
  type BudgetItem, type InsertBudgetItem, type PnlEntry, type InsertPnlEntry,
  type ActivityLog, type InsertActivityLog,
  type Payment, type InsertPayment,
  type WeddingVendor, type InsertWeddingVendor,
  type GuestEvent, type InsertGuestEvent,
  type ConsultationLead, type InsertConsultationLead,
  type AgentAction, type InsertAgentAction,
  type PsplLead, type InsertPsplLead,
  type PaymentSchedule, type InsertPaymentSchedule,
  type Budget, type InsertBudget,
  type AiNote, type InsertAiNote,
} from "@shared/schema";
import { eq, and, desc, ne } from "drizzle-orm";
import type { IStorage } from "./storage";

// Database connection
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.warn("DATABASE_URL environment variable is missing. DatabaseStorage will be unavailable.");
}
const client = databaseUrl ? postgres(databaseUrl) : null;
export const db = client ? drizzle(client) : undefined as any;

export async function closeDatabaseConnection() {
  await client?.end();
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  // Wedding methods
  async getWeddings(): Promise<Wedding[]> {
    return await db.select().from(weddings).where(ne(weddings.status, "archived")).orderBy(desc(weddings.createdAt));
  }

  async getWedding(id: number): Promise<Wedding | undefined> {
    const result = await db.select().from(weddings).where(eq(weddings.id, id)).limit(1);
    return result[0];
  }

  async getWeddingsByPlanner(plannerId: number): Promise<Wedding[]> {
    return await db.select().from(weddings).where(eq(weddings.plannerId, plannerId));
  }

  async getWeddingsByClient(clientId: number): Promise<Wedding[]> {
    return await db.select().from(weddings).where(eq(weddings.clientId, clientId));
  }

  async createWedding(wedding: InsertWedding): Promise<Wedding> {
    const result = await db.insert(weddings).values(wedding).returning();
    return result[0];
  }

  async updateWedding(id: number, wedding: Partial<InsertWedding>): Promise<Wedding | undefined> {
    const result = await db.update(weddings).set(wedding).where(eq(weddings.id, id)).returning();
    return result[0];
  }

  // Event methods
  async getEventsByWedding(weddingId: number): Promise<Event[]> {
    return await db.select().from(events).where(eq(events.weddingId, weddingId));
  }

  async getEvent(id: number): Promise<Event | undefined> {
    const result = await db.select().from(events).where(eq(events.id, id)).limit(1);
    return result[0];
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const result = await db.insert(events).values(event).returning();
    return result[0];
  }

  async updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const result = await db.update(events).set(event).where(eq(events.id, id)).returning();
    return result[0];
  }

  // Guest methods
  async getGuests(): Promise<Guest[]> {
    return await db.select().from(guests).orderBy(desc(guests.createdAt));
  }

  async getGuestsByWedding(weddingId: number): Promise<Guest[]> {
    return await db.select().from(guests).where(eq(guests.weddingId, weddingId));
  }

  async getGuest(id: number): Promise<Guest | undefined> {
    const result = await db.select().from(guests).where(eq(guests.id, id)).limit(1);
    return result[0];
  }

  async createGuest(guest: InsertGuest): Promise<Guest> {
    const result = await db.insert(guests).values(guest).returning();
    return result[0];
  }

  async updateGuest(id: number, guest: Partial<InsertGuest>): Promise<Guest | undefined> {
    const result = await db.update(guests).set(guest).where(eq(guests.id, id)).returning();
    return result[0];
  }

  async deleteGuest(id: number): Promise<boolean> {
    const result = await db.delete(guests).where(eq(guests.id, id)).returning({ id: guests.id });
    return result.length > 0;
  }

  // Vendor methods
  async getVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors).orderBy(desc(vendors.createdAt));
  }

  async getVendor(id: number): Promise<Vendor | undefined> {
    const result = await db.select().from(vendors).where(eq(vendors.id, id)).limit(1);
    return result[0];
  }

  async getVendorsByWedding(weddingId: number): Promise<Vendor[]> {
    const result = await db
      .select({
        id: vendors.id,
        name: vendors.name,
        category: vendors.category,
        contactPerson: vendors.contactPerson,
        phone: vendors.phone,
        email: vendors.email,
        address: vendors.address,
        status: vendors.status,
        notes: vendors.notes,
        reliabilityNotes: vendors.reliabilityNotes,
        createdAt: vendors.createdAt,
      })
      .from(vendors)
      .innerJoin(weddingVendors, eq(vendors.id, weddingVendors.vendorId))
      .where(eq(weddingVendors.weddingId, weddingId));
    return result;
  }

  async createVendor(vendor: InsertVendor): Promise<Vendor> {
    const result = await db.insert(vendors).values(vendor).returning();
    return result[0];
  }

  async assignVendorToWedding(weddingId: number, vendorId: number): Promise<void> {
    const existing = await db
      .select({ id: weddingVendors.id })
      .from(weddingVendors)
      .where(and(eq(weddingVendors.weddingId, weddingId), eq(weddingVendors.vendorId, vendorId)))
      .limit(1);
    if (existing[0]) return;

    await db.insert(weddingVendors).values({
      weddingId,
      vendorId,
      status: "assigned",
    });
  }

  async updateVendor(id: number, vendor: Partial<InsertVendor>): Promise<Vendor | undefined> {
    const result = await db.update(vendors).set(vendor).where(eq(vendors.id, id)).returning();
    return result[0];
  }

  async deleteVendor(id: number): Promise<boolean> {
    const result = await db.delete(vendors).where(eq(vendors.id, id)).returning({ id: vendors.id });
    return result.length > 0;
  }

  // Task methods
  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTasksByWedding(weddingId: number): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.weddingId, weddingId));
  }

  async getTask(id: number): Promise<Task | undefined> {
    const result = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return result[0];
  }

  async createTask(task: InsertTask): Promise<Task> {
    const result = await db.insert(tasks).values(task).returning();
    return result[0];
  }

  async updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined> {
    const result = await db.update(tasks).set(task).where(eq(tasks.id, id)).returning();
    return result[0];
  }

  async deleteTask(id: number): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });
    return result.length > 0;
  }

  // File methods
  async getFilesByWedding(weddingId: number): Promise<File[]> {
    return await db.select().from(files).where(eq(files.weddingId, weddingId));
  }

  async createFile(file: InsertFile): Promise<File> {
    const result = await db.insert(files).values(file).returning();
    return result[0];
  }

  async deleteFile(id: number): Promise<boolean> {
    const result = await db.delete(files).where(eq(files.id, id)).returning({ id: files.id });
    return result.length > 0;
  }

  // Leads Pipeline methods
  async getLeads(): Promise<Lead[]> {
    return await db.select().from(leadsPipeline).orderBy(desc(leadsPipeline.createdAt));
  }

  async getLead(id: string): Promise<Lead | undefined> {
    const result = await db.select().from(leadsPipeline).where(eq(leadsPipeline.id, id)).limit(1);
    return result[0];
  }

  async getLeadsByStage(stage: string): Promise<Lead[]> {
    return await db.select().from(leadsPipeline).where(eq(leadsPipeline.currentStage, stage));
  }

  async getLeadsByAssignee(userId: number): Promise<Lead[]> {
    return await db.select().from(leadsPipeline).where(eq(leadsPipeline.assignedPlanner, userId));
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const result = await db.insert(leadsPipeline).values(lead).returning();
    return result[0];
  }

  async updateLead(id: string, lead: Partial<InsertLead>): Promise<Lead | undefined> {
    const result = await db.update(leadsPipeline).set(lead).where(eq(leadsPipeline.id, id)).returning();
    return result[0];
  }

  async deleteLead(id: string): Promise<boolean> {
    const result = await db.delete(leadsPipeline).where(eq(leadsPipeline.id, id));
    return result.length > 0;
  }

  // Budget methods
  async getBudgetByWedding(weddingId: number): Promise<BudgetItem[]> {
    return await db.select().from(budgetItems).where(eq(budgetItems.weddingId, weddingId));
  }

  async createBudgetItem(item: InsertBudgetItem): Promise<BudgetItem> {
    const result = await db.insert(budgetItems).values(item).returning();
    return result[0];
  }

  async updateBudgetItem(id: number, item: Partial<InsertBudgetItem>): Promise<BudgetItem | undefined> {
    const result = await db.update(budgetItems).set(item).where(eq(budgetItems.id, id)).returning();
    return result[0];
  }

  // Payment methods
  async getPaymentsByWedding(weddingId: number): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.weddingId, weddingId));
  }

  async getPayment(id: number): Promise<Payment | undefined> {
    const result = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
    return result[0];
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const result = await db.insert(payments).values(payment).returning();
    return result[0];
  }

  async updatePayment(id: number, payment: Partial<InsertPayment>): Promise<Payment | undefined> {
    const result = await db.update(payments).set(payment).where(eq(payments.id, id)).returning();
    return result[0];
  }

  async deletePayment(id: number): Promise<boolean> {
    const result = await db.delete(payments).where(eq(payments.id, id)).returning({ id: payments.id });
    return result.length > 0;
  }

  // Wedding-vendor assignment methods
  async getWeddingVendorAssignments(weddingId: number): Promise<WeddingVendor[]> {
    return await db.select().from(weddingVendors).where(eq(weddingVendors.weddingId, weddingId));
  }

  async createWeddingVendorAssignment(data: InsertWeddingVendor): Promise<WeddingVendor> {
    const existing = await db
      .select()
      .from(weddingVendors)
      .where(and(eq(weddingVendors.weddingId, data.weddingId), eq(weddingVendors.vendorId, data.vendorId)))
      .limit(1);
    if (existing[0]) return existing[0];
    const result = await db.insert(weddingVendors).values(data).returning();
    return result[0];
  }

  async removeVendorFromWedding(weddingId: number, vendorId: number): Promise<boolean> {
    const result = await db
      .delete(weddingVendors)
      .where(and(eq(weddingVendors.weddingId, weddingId), eq(weddingVendors.vendorId, vendorId)))
      .returning({ id: weddingVendors.id });
    return result.length > 0;
  }

  // Guest-event attendance methods
  async getAttendanceByEvent(eventId: number): Promise<GuestEvent[]> {
    return await db.select().from(guestEvents).where(eq(guestEvents.eventId, eventId));
  }

  async createGuestEvent(data: InsertGuestEvent): Promise<GuestEvent> {
    const result = await db.insert(guestEvents).values(data).returning();
    return result[0];
  }

  async updateGuestEvent(id: number, data: Partial<InsertGuestEvent>): Promise<GuestEvent | undefined> {
    const result = await db.update(guestEvents).set(data).where(eq(guestEvents.id, id)).returning();
    return result[0];
  }

  async deleteGuestEvent(id: number): Promise<boolean> {
    const result = await db.delete(guestEvents).where(eq(guestEvents.id, id)).returning({ id: guestEvents.id });
    return result.length > 0;
  }

  // P&L Entry methods
  async getPnlEntries(): Promise<PnlEntry[]> {
    return await db.select().from(pnlEntries).orderBy(desc(pnlEntries.createdAt));
  }

  async getPnlEntry(id: string): Promise<PnlEntry | undefined> {
    const result = await db.select().from(pnlEntries).where(eq(pnlEntries.id, id));
    return result[0];
  }

  async getPnlEntriesByLead(leadId: string): Promise<PnlEntry[]> {
    return await db.select().from(pnlEntries).where(eq(pnlEntries.leadId, leadId));
  }

  async createPnlEntry(entry: InsertPnlEntry): Promise<PnlEntry> {
    const result = await db.insert(pnlEntries).values(entry).returning();
    return result[0];
  }

  async updatePnlEntry(id: string, entry: Partial<InsertPnlEntry>): Promise<PnlEntry | undefined> {
    const result = await db.update(pnlEntries).set(entry).where(eq(pnlEntries.id, id)).returning();
    return result[0];
  }

  async deletePnlEntry(id: string): Promise<boolean> {
    const result = await db.delete(pnlEntries).where(eq(pnlEntries.id, id));
    return result.length > 0;
  }

  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const result = await db.insert(activityLogs).values(log).returning();
    return result[0];
  }

  async getActivityLogsByWedding(weddingId: number): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs).where(eq(activityLogs.weddingId, weddingId)).orderBy(desc(activityLogs.createdAt));
  }

  async getActivityLogsByEntity(entityType: string, entityId: string): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs)
      .where(and(eq(activityLogs.entityType, entityType), eq(activityLogs.entityId, entityId)))
      .orderBy(desc(activityLogs.createdAt));
  }

  async getRecentActivityLogs(limit = 50): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(limit);
  }

  async getConsultationLeads(): Promise<ConsultationLead[]> {
    return await db.select().from(consultationLeads).orderBy(desc(consultationLeads.createdAt));
  }

  async getConsultationLead(id: string): Promise<ConsultationLead | undefined> {
    const result = await db.select().from(consultationLeads).where(eq(consultationLeads.id, id)).limit(1);
    return result[0];
  }

  async createConsultationLead(lead: InsertConsultationLead): Promise<ConsultationLead> {
    const result = await db.insert(consultationLeads).values(lead).returning();
    return result[0];
  }

  async updateConsultationLead(id: string, lead: Partial<InsertConsultationLead>): Promise<ConsultationLead | undefined> {
    const result = await db.update(consultationLeads).set({ ...lead, updatedAt: new Date() }).where(eq(consultationLeads.id, id)).returning();
    return result[0];
  }

  async deleteConsultationLead(id: string): Promise<boolean> {
    const result = await db.delete(consultationLeads).where(eq(consultationLeads.id, id)).returning();
    return result.length > 0;
  }
  async createAgentAction(data: InsertAgentAction): Promise<AgentAction> {
    const result = await db.insert(agentActions).values(data).returning();
    return result[0];
  }

  async getAgentActions(filters?: { status?: string; weddingId?: number; entityType?: string }): Promise<AgentAction[]> {
    const conditions = [];
    if (filters?.status) conditions.push(eq(agentActions.status, filters.status));
    if (filters?.weddingId !== undefined) conditions.push(eq(agentActions.weddingId, filters.weddingId));
    if (filters?.entityType) conditions.push(eq(agentActions.entityType, filters.entityType));

    if (conditions.length > 0) {
      return await db.select().from(agentActions).where(and(...conditions)).orderBy(desc(agentActions.createdAt));
    }
    return await db.select().from(agentActions).orderBy(desc(agentActions.createdAt));
  }

  async getAgentAction(id: string): Promise<AgentAction | undefined> {
    const result = await db.select().from(agentActions).where(eq(agentActions.id, id)).limit(1);
    return result[0];
  }

  async updateAgentActionStatus(id: string, status: string, approvedBy?: number, executedAt?: Date): Promise<AgentAction | undefined> {
    const updates: Partial<InsertAgentAction> = { status };
    if (approvedBy !== undefined) updates.approvedBy = approvedBy;
    if (executedAt !== undefined) updates.executedAt = executedAt;
    const result = await db.update(agentActions).set(updates).where(eq(agentActions.id, id)).returning();
    return result[0];
  }

  // ─── V1 PSPL CRM Leads ──────────────────────────────────────────────────────
  async createPsplLead(data: InsertPsplLead): Promise<PsplLead> {
    const result = await db.insert(psplLeads).values(data).returning();
    return result[0];
  }

  async getPsplLeads(filters?: { status?: string; temperature?: string }): Promise<PsplLead[]> {
    const rows: PsplLead[] = await db.select().from(psplLeads).orderBy(desc(psplLeads.createdAt));
    let out = rows;
    if (filters?.status) out = out.filter((l: PsplLead) => l.status === filters.status);
    if (filters?.temperature) out = out.filter((l: PsplLead) => l.leadTemperature === filters.temperature);
    return out;
  }

  async getPsplLead(id: number): Promise<PsplLead | undefined> {
    const result = await db.select().from(psplLeads).where(eq(psplLeads.id, id));
    return result[0];
  }

  async updatePsplLead(id: number, data: Partial<InsertPsplLead>): Promise<PsplLead> {
    const result = await db.update(psplLeads).set(data).where(eq(psplLeads.id, id)).returning();
    if (!result[0]) throw new Error(`PsplLead ${id} not found`);
    return result[0];
  }

  async deletePsplLead(id: number): Promise<void> {
    await db.delete(psplLeads).where(eq(psplLeads.id, id));
  }

  // ─── Payment Schedules ───────────────────────────────────────────────────────
  async createPaymentSchedule(data: InsertPaymentSchedule): Promise<PaymentSchedule> {
    const result = await db.insert(paymentSchedule).values(data).returning();
    return result[0];
  }

  async getPaymentSchedules(filters?: { weddingId?: number; leadId?: number }): Promise<PaymentSchedule[]> {
    const rows: PaymentSchedule[] = await db.select().from(paymentSchedule).orderBy(desc(paymentSchedule.createdAt));
    let out = rows;
    if (filters?.weddingId !== undefined) out = out.filter((p: PaymentSchedule) => p.weddingId === filters.weddingId);
    if (filters?.leadId !== undefined) out = out.filter((p: PaymentSchedule) => p.leadId === filters.leadId);
    return out;
  }

  async updatePaymentSchedule(id: number, data: Partial<InsertPaymentSchedule>): Promise<PaymentSchedule> {
    const result = await db.update(paymentSchedule).set(data).where(eq(paymentSchedule.id, id)).returning();
    if (!result[0]) throw new Error(`PaymentSchedule ${id} not found`);
    return result[0];
  }

  // ─── Budget Summaries ────────────────────────────────────────────────────────
  async createBudget(data: InsertBudget): Promise<Budget> {
    const result = await db.insert(budgetsTable).values(data).returning();
    return result[0];
  }

  async getBudgetSummary(weddingId: number): Promise<Budget | undefined> {
    const result = await db.select().from(budgetsTable).where(eq(budgetsTable.weddingId, weddingId));
    return result[0];
  }

  async upsertBudget(weddingId: number, data: Partial<InsertBudget>): Promise<Budget> {
    const existing = await this.getBudgetSummary(weddingId);
    if (existing) {
      const result = await db.update(budgetsTable).set({ ...data, updatedAt: new Date() }).where(eq(budgetsTable.weddingId, weddingId)).returning();
      return result[0];
    }
    return this.createBudget({ weddingId, ...data } as InsertBudget);
  }

  // ─── AI Notes ───────────────────────────────────────────────────────────────
  async createAiNote(data: InsertAiNote): Promise<AiNote> {
    const result = await db.insert(aiNotes).values(data).returning();
    return result[0];
  }

  async getAiNotes(filters?: { weddingId?: number; leadId?: number }): Promise<AiNote[]> {
    const rows: AiNote[] = await db.select().from(aiNotes).orderBy(desc(aiNotes.createdAt));
    let out = rows;
    if (filters?.weddingId !== undefined) out = out.filter((n: AiNote) => n.linkedWeddingId === filters.weddingId);
    if (filters?.leadId !== undefined) out = out.filter((n: AiNote) => n.linkedLeadId === filters.leadId);
    return out;
  }

  // ─── Dashboard ───────────────────────────────────────────────────────────────
  async getDashboardSummary() {
    const allWeddings: Wedding[] = await db.select().from(weddings);
    const activeWeddings = allWeddings.filter((w: Wedding) => w.status !== "completed" && w.status !== "archived");
    const allPsplLeads: PsplLead[] = await db.select().from(psplLeads).orderBy(desc(psplLeads.createdAt));
    const activeLeads = allPsplLeads.filter((l: PsplLead) => l.status !== "won" && l.status !== "lost");
    const hotLeads = allPsplLeads.filter((l: PsplLead) => l.leadTemperature === "hot");
    const allPS: PaymentSchedule[] = await db.select().from(paymentSchedule);
    const today = new Date().toISOString().split("T")[0];
    const overduePayments = allPS.filter((p: PaymentSchedule) => p.status === "pending" && p.dueDate && p.dueDate < today);
    const pendingPayments = allPS.filter((p: PaymentSchedule) => p.status === "pending");
    const allTasks: Task[] = await db.select().from(tasks);
    const openTasks = allTasks.filter((t: Task) => t.status !== "completed");
    const highPriorityTasks = openTasks.filter((t: Task) => t.priority === "high").slice(0, 5);
    return {
      activeWeddingsCount: activeWeddings.length,
      activeLeadsCount: activeLeads.length,
      hotLeadsCount: hotLeads.length,
      pendingPaymentsTotal: pendingPayments.reduce((sum: number, p: PaymentSchedule) => sum + ((p.amount ?? 0) - (p.paidAmount ?? 0)), 0),
      overduePaymentsTotal: overduePayments.reduce((sum: number, p: PaymentSchedule) => sum + ((p.amount ?? 0) - (p.paidAmount ?? 0)), 0),
      openTasksCount: openTasks.length,
      recentLeads: allPsplLeads.slice(0, 5),
      overduePayments: overduePayments.slice(0, 5),
      highPriorityTasks,
    };
  }

  async getFounderDashboard() {
    const allWeddings: Wedding[] = await db.select().from(weddings);
    const allPsplLeads: PsplLead[] = await db.select().from(psplLeads);
    const allPS: PaymentSchedule[] = await db.select().from(paymentSchedule);
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
    const revenueThisMonth = allPS
      .filter((p: PaymentSchedule) => p.status === "paid" && p.createdAt && p.createdAt.toISOString().split("T")[0] >= monthStart)
      .reduce((sum: number, p: PaymentSchedule) => sum + (p.paidAmount ?? 0), 0);
    const pendingPaymentsTotal = allPS
      .filter((p: PaymentSchedule) => p.status === "pending")
      .reduce((sum: number, p: PaymentSchedule) => sum + ((p.amount ?? 0) - (p.paidAmount ?? 0)), 0);
    const clientRisks = allWeddings.filter((w: Wedding) => w.riskNotes && w.riskNotes.trim() !== "");
    const fourteenDaysAgo = new Date(today);
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    const fourteenDaysAgoStr = fourteenDaysAgo.toISOString().split("T")[0];
    const deadLeads = allPsplLeads.filter((l: PsplLead) =>
      l.status !== "won" && l.status !== "lost" &&
      (!l.nextFollowUpDate || l.nextFollowUpDate < fourteenDaysAgoStr)
    );
    const highValueOpportunities = allPsplLeads.filter((l: PsplLead) =>
      l.leadTemperature === "hot" && l.budgetMax && l.budgetMax >= 1500000
    );
    return { revenueThisMonth, pendingPaymentsTotal, clientRisks, deadLeads, highValueOpportunities };
  }
}
