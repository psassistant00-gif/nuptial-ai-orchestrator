import {
  users, weddings, events, guests, guestEvents, vendors, weddingVendors,
  tasks, files, telegramMessages, leadsPipeline, budgetItems, payments, pnlEntries,
  activityLogs, consultationLeads,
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

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Wedding methods
  getWeddings(): Promise<Wedding[]>;
  getWedding(id: number): Promise<Wedding | undefined>;
  getWeddingsByPlanner(plannerId: number): Promise<Wedding[]>;
  getWeddingsByClient(clientId: number): Promise<Wedding[]>;
  createWedding(wedding: InsertWedding): Promise<Wedding>;
  updateWedding(id: number, wedding: Partial<InsertWedding>): Promise<Wedding | undefined>;
  
  // Event methods
  getEventsByWedding(weddingId: number): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event | undefined>;
  
  // Guest methods
  getGuests(): Promise<Guest[]>;
  getGuestsByWedding(weddingId: number): Promise<Guest[]>;
  getGuest(id: number): Promise<Guest | undefined>;
  createGuest(guest: InsertGuest): Promise<Guest>;
  updateGuest(id: number, guest: Partial<InsertGuest>): Promise<Guest | undefined>;
  deleteGuest(id: number): Promise<boolean>;
  
  // Vendor methods
  getVendors(): Promise<Vendor[]>;
  getVendor(id: number): Promise<Vendor | undefined>;
  getVendorsByWedding(weddingId: number): Promise<Vendor[]>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  assignVendorToWedding(weddingId: number, vendorId: number): Promise<void>;
  updateVendor(id: number, vendor: Partial<InsertVendor>): Promise<Vendor | undefined>;
  deleteVendor(id: number): Promise<boolean>;
  
  // Task methods
  getTasks(): Promise<Task[]>;
  getTasksByWedding(weddingId: number): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<boolean>;
  
  // File methods
  getFilesByWedding(weddingId: number): Promise<File[]>;
  createFile(file: InsertFile): Promise<File>;
  deleteFile(id: number): Promise<boolean>;
  
  // Leads Pipeline methods
  getLeads(): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  getLeadsByStage(stage: string): Promise<Lead[]>;
  getLeadsByAssignee(userId: number): Promise<Lead[]>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, lead: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: string): Promise<boolean>;
  
  // Budget methods
  getBudgetByWedding(weddingId: number): Promise<BudgetItem[]>;
  createBudgetItem(item: InsertBudgetItem): Promise<BudgetItem>;
  updateBudgetItem(id: number, item: Partial<InsertBudgetItem>): Promise<BudgetItem | undefined>;

  // Payment methods
  getPaymentsByWedding(weddingId: number): Promise<Payment[]>;
  getPayment(id: number): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: number, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  deletePayment(id: number): Promise<boolean>;

  // Wedding-vendor assignment methods
  getWeddingVendorAssignments(weddingId: number): Promise<WeddingVendor[]>;
  createWeddingVendorAssignment(data: InsertWeddingVendor): Promise<WeddingVendor>;
  removeVendorFromWedding(weddingId: number, vendorId: number): Promise<boolean>;

  // Guest-event attendance methods
  getAttendanceByEvent(eventId: number): Promise<GuestEvent[]>;
  createGuestEvent(data: InsertGuestEvent): Promise<GuestEvent>;
  updateGuestEvent(id: number, data: Partial<InsertGuestEvent>): Promise<GuestEvent | undefined>;
  deleteGuestEvent(id: number): Promise<boolean>;

  // P&L Entry methods
  getPnlEntries(): Promise<PnlEntry[]>;
  getPnlEntry(id: string): Promise<PnlEntry | undefined>;
  getPnlEntriesByLead(leadId: string): Promise<PnlEntry[]>;
  createPnlEntry(entry: InsertPnlEntry): Promise<PnlEntry>;
  updatePnlEntry(id: string, entry: Partial<InsertPnlEntry>): Promise<PnlEntry | undefined>;
  deletePnlEntry(id: string): Promise<boolean>;

  // Activity log methods
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getActivityLogsByWedding(weddingId: number): Promise<ActivityLog[]>;
  getActivityLogsByEntity(entityType: string, entityId: string): Promise<ActivityLog[]>;
  getRecentActivityLogs(limit?: number): Promise<ActivityLog[]>;

  // Consultation lead methods
  getConsultationLeads(): Promise<ConsultationLead[]>;
  getConsultationLead(id: string): Promise<ConsultationLead | undefined>;
  createConsultationLead(lead: InsertConsultationLead): Promise<ConsultationLead>;
  updateConsultationLead(id: string, lead: Partial<InsertConsultationLead>): Promise<ConsultationLead | undefined>;
  deleteConsultationLead(id: string): Promise<boolean>;
  // Agent action methods
  createAgentAction(data: InsertAgentAction): Promise<AgentAction>;
  getAgentActions(filters?: { status?: string; weddingId?: number; entityType?: string }): Promise<AgentAction[]>;
  getAgentAction(id: string): Promise<AgentAction | undefined>;
  updateAgentActionStatus(id: string, status: string, approvedBy?: number, executedAt?: Date): Promise<AgentAction | undefined>;

  // V1 PSPL CRM Leads
  createPsplLead(data: InsertPsplLead): Promise<PsplLead>;
  getPsplLeads(filters?: { status?: string; temperature?: string }): Promise<PsplLead[]>;
  getPsplLead(id: number): Promise<PsplLead | undefined>;
  updatePsplLead(id: number, data: Partial<InsertPsplLead>): Promise<PsplLead>;
  deletePsplLead(id: number): Promise<void>;

  // Payment Schedules
  createPaymentSchedule(data: InsertPaymentSchedule): Promise<PaymentSchedule>;
  getPaymentSchedules(filters?: { weddingId?: number; leadId?: number }): Promise<PaymentSchedule[]>;
  updatePaymentSchedule(id: number, data: Partial<InsertPaymentSchedule>): Promise<PaymentSchedule>;

  // Budget summaries
  createBudget(data: InsertBudget): Promise<Budget>;
  getBudgetSummary(weddingId: number): Promise<Budget | undefined>;
  upsertBudget(weddingId: number, data: Partial<InsertBudget>): Promise<Budget>;

  // AI Notes
  createAiNote(data: InsertAiNote): Promise<AiNote>;
  getAiNotes(filters?: { weddingId?: number; leadId?: number }): Promise<AiNote[]>;

  // Dashboard
  getDashboardSummary(): Promise<{
    activeWeddingsCount: number;
    activeLeadsCount: number;
    hotLeadsCount: number;
    pendingPaymentsTotal: number;
    overduePaymentsTotal: number;
    openTasksCount: number;
    recentLeads: PsplLead[];
    overduePayments: PaymentSchedule[];
    highPriorityTasks: Task[];
  }>;
  getFounderDashboard(): Promise<{
    revenueThisMonth: number;
    pendingPaymentsTotal: number;
    clientRisks: Wedding[];
    deadLeads: PsplLead[];
    highValueOpportunities: PsplLead[];
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private weddings: Map<number, Wedding>;
  private events: Map<number, Event>;
  private guests: Map<number, Guest>;
  private vendors: Map<number, Vendor>;
  private weddingVendors: Map<number, WeddingVendor>;
  private tasks: Map<number, Task>;
  private files: Map<number, File>;
  private leads: Map<string, Lead>;
  private budgetItems: Map<number, BudgetItem>;
  private paymentsMap: Map<number, Payment>;
  private guestEventsMap: Map<number, GuestEvent>;
  private pnlEntries: Map<string, PnlEntry>;
  private activityLogs: Map<number, ActivityLog>;
  private consultationLeadsMap: Map<string, ConsultationLead>;
  private agentActionsMap: Map<string, AgentAction>;
  private psplLeadsMap: Map<number, PsplLead> = new Map();
  private paymentScheduleMap: Map<number, PaymentSchedule> = new Map();
  private budgetsMap: Map<number, Budget> = new Map();
  private aiNotesMap: Map<number, AiNote> = new Map();
  private currentId: number;

  constructor() {
    this.users = new Map();
    this.weddings = new Map();
    this.events = new Map();
    this.guests = new Map();
    this.vendors = new Map();
    this.weddingVendors = new Map();
    this.tasks = new Map();
    this.files = new Map();
    this.leads = new Map();
    this.budgetItems = new Map();
    this.paymentsMap = new Map();
    this.guestEventsMap = new Map();
    this.pnlEntries = new Map();
    this.activityLogs = new Map();
    this.consultationLeadsMap = new Map();
    this.agentActionsMap = new Map();
    this.currentId = 1;
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = {
      ...insertUser,
      id,
      role: insertUser.role ?? "client",
      assignedEvents: insertUser.assignedEvents ?? null,
      permissions: insertUser.permissions ?? null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  // Wedding methods
  async getWeddings(): Promise<Wedding[]> {
    return Array.from(this.weddings.values()).filter((wedding) => wedding.status !== "archived");
  }

  async getWedding(id: number): Promise<Wedding | undefined> {
    return this.weddings.get(id);
  }

  async getWeddingsByPlanner(plannerId: number): Promise<Wedding[]> {
    return Array.from(this.weddings.values()).filter(w => w.plannerId === plannerId);
  }

  async getWeddingsByClient(clientId: number): Promise<Wedding[]> {
    return Array.from(this.weddings.values()).filter(w => w.clientId === clientId);
  }

  async createWedding(insertWedding: InsertWedding): Promise<Wedding> {
    const id = this.currentId++;
    const wedding: Wedding = {
      ...insertWedding,
      id,
      totalGuests: insertWedding.totalGuests ?? 0,
      status: insertWedding.status ?? "planning",
      plannerId: insertWedding.plannerId ?? null,
      clientId: insertWedding.clientId ?? null,
      clientPreference: insertWedding.clientPreference ?? null,
      communicationPreference: insertWedding.communicationPreference ?? null,
      decisionMaker: insertWedding.decisionMaker ?? null,
      importantNotes: insertWedding.importantNotes ?? null,
      riskNotes: insertWedding.riskNotes ?? null,
      createdAt: new Date(),
    };
    this.weddings.set(id, wedding);
    return wedding;
  }

  async updateWedding(id: number, updateData: Partial<InsertWedding>): Promise<Wedding | undefined> {
    const wedding = this.weddings.get(id);
    if (!wedding) return undefined;
    
    const updated = { ...wedding, ...updateData };
    this.weddings.set(id, updated);
    return updated;
  }

  // Event methods
  async getEventsByWedding(weddingId: number): Promise<Event[]> {
    return Array.from(this.events.values()).filter(e => e.weddingId === weddingId);
  }

  async getEvent(id: number): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const id = this.currentId++;
    const event: Event = {
      ...insertEvent,
      id,
      decorTheme: insertEvent.decorTheme ?? null,
      expectedGuests: insertEvent.expectedGuests ?? 0,
      status: insertEvent.status ?? "planned",
      notes: insertEvent.notes ?? null,
      createdAt: new Date(),
    };
    this.events.set(id, event);
    return event;
  }

  async updateEvent(id: number, updateData: Partial<InsertEvent>): Promise<Event | undefined> {
    const event = this.events.get(id);
    if (!event) return undefined;
    
    const updated = { ...event, ...updateData };
    this.events.set(id, updated);
    return updated;
  }

  // Guest methods
  async getGuests(): Promise<Guest[]> {
    return Array.from(this.guests.values());
  }

  async getGuestsByWedding(weddingId: number): Promise<Guest[]> {
    return Array.from(this.guests.values()).filter(g => g.weddingId === weddingId);
  }

  async getGuest(id: number): Promise<Guest | undefined> {
    return this.guests.get(id);
  }

  async createGuest(insertGuest: InsertGuest): Promise<Guest> {
    const id = this.currentId++;
    const guest: Guest = {
      ...insertGuest,
      id,
      email: insertGuest.email ?? null,
      phone: insertGuest.phone ?? null,
      familySize: insertGuest.familySize ?? 1,
      rsvpStatus: insertGuest.rsvpStatus ?? "pending",
      dietaryPreferences: insertGuest.dietaryPreferences ?? null,
      notes: insertGuest.notes ?? null,
      familySide: (insertGuest as any).familySide ?? "common",
      city: (insertGuest as any).city ?? null,
      arrivalStatus: (insertGuest as any).arrivalStatus ?? "unknown",
      departureStatus: (insertGuest as any).departureStatus ?? null,
      roomRequired: (insertGuest as any).roomRequired ?? false,
      roomAllocated: (insertGuest as any).roomAllocated ?? null,
      pickupRequired: (insertGuest as any).pickupRequired ?? false,
      dropRequired: (insertGuest as any).dropRequired ?? false,
      vipFlag: (insertGuest as any).vipFlag ?? false,
      specialHandlingNotes: (insertGuest as any).specialHandlingNotes ?? null,
      createdAt: new Date(),
    };
    this.guests.set(id, guest);
    return guest;
  }

  async updateGuest(id: number, updateData: Partial<InsertGuest>): Promise<Guest | undefined> {
    const guest = this.guests.get(id);
    if (!guest) return undefined;
    
    const updated = { ...guest, ...updateData };
    this.guests.set(id, updated);
    return updated;
  }

  async deleteGuest(id: number): Promise<boolean> {
    return this.guests.delete(id);
  }

  // Vendor methods
  async getVendors(): Promise<Vendor[]> {
    return Array.from(this.vendors.values());
  }

  async getVendor(id: number): Promise<Vendor | undefined> {
    return this.vendors.get(id);
  }

  async getVendorsByWedding(weddingId: number): Promise<Vendor[]> {
    const vendorIds = new Set(
      Array.from(this.weddingVendors.values())
        .filter((a) => a.weddingId === weddingId)
        .map((a) => a.vendorId)
    );
    return Array.from(this.vendors.values()).filter((v) => vendorIds.has(v.id));
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const id = this.currentId++;
    const vendor: Vendor = {
      ...insertVendor,
      id,
      contactPerson: insertVendor.contactPerson ?? null,
      phone: insertVendor.phone ?? null,
      email: insertVendor.email ?? null,
      address: insertVendor.address ?? null,
      status: insertVendor.status ?? "pending",
      notes: insertVendor.notes ?? null,
      reliabilityNotes: insertVendor.reliabilityNotes ?? null,
      createdAt: new Date(),
    };
    this.vendors.set(id, vendor);
    return vendor;
  }

  async assignVendorToWedding(weddingId: number, vendorId: number): Promise<void> {
    await this.createWeddingVendorAssignment({ weddingId, vendorId, status: "assigned" });
  }

  async getWeddingVendorAssignments(weddingId: number): Promise<WeddingVendor[]> {
    return Array.from(this.weddingVendors.values()).filter((a) => a.weddingId === weddingId);
  }

  async createWeddingVendorAssignment(data: InsertWeddingVendor): Promise<WeddingVendor> {
    const existing = Array.from(this.weddingVendors.values()).find(
      (a) => a.weddingId === data.weddingId && a.vendorId === data.vendorId
    );
    if (existing) return existing;
    const id = this.currentId++;
    const assignment: WeddingVendor = {
      id,
      weddingId: data.weddingId,
      vendorId: data.vendorId,
      eventId: data.eventId ?? null,
      contractAmount: data.contractAmount ?? null,
      status: data.status ?? "assigned",
      notes: data.notes ?? null,
      createdAt: new Date(),
    };
    this.weddingVendors.set(id, assignment);
    return assignment;
  }

  async removeVendorFromWedding(weddingId: number, vendorId: number): Promise<boolean> {
    for (const [id, a] of Array.from(this.weddingVendors.entries())) {
      if (a.weddingId === weddingId && a.vendorId === vendorId) {
        this.weddingVendors.delete(id);
        return true;
      }
    }
    return false;
  }

  async updateVendor(id: number, updateData: Partial<InsertVendor>): Promise<Vendor | undefined> {
    const vendor = this.vendors.get(id);
    if (!vendor) return undefined;
    
    const updated = { ...vendor, ...updateData };
    this.vendors.set(id, updated);
    return updated;
  }

  async deleteVendor(id: number): Promise<boolean> {
    for (const [assignmentId, a] of Array.from(this.weddingVendors.entries())) {
      if (a.vendorId === id) this.weddingVendors.delete(assignmentId);
    }
    return this.vendors.delete(id);
  }

  // Task methods
  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }

  async getTasksByWedding(weddingId: number): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(t => t.weddingId === weddingId);
  }

  async getTask(id: number): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = this.currentId++;
    const task: Task = {
      ...insertTask,
      id,
      eventId: insertTask.eventId ?? null,
      description: insertTask.description ?? null,
      assignedTo: insertTask.assignedTo ?? null,
      dueDate: insertTask.dueDate ?? null,
      priority: insertTask.priority ?? "medium",
      status: insertTask.status ?? "pending",
      createdAt: new Date(),
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: number, updateData: Partial<InsertTask>): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    
    const updated = { ...task, ...updateData };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: number): Promise<boolean> {
    return this.tasks.delete(id);
  }

  // File methods
  async getFilesByWedding(weddingId: number): Promise<File[]> {
    return Array.from(this.files.values()).filter(f => f.weddingId === weddingId);
  }

  async createFile(insertFile: InsertFile): Promise<File> {
    const id = this.currentId++;
    const file: File = {
      ...insertFile,
      id,
      eventId: insertFile.eventId ?? null,
      vendorId: insertFile.vendorId ?? null,
      fileSize: insertFile.fileSize ?? null,
      uploadedBy: insertFile.uploadedBy ?? null,
      category: insertFile.category ?? null,
      createdAt: new Date(),
    };
    this.files.set(id, file);
    return file;
  }

  async deleteFile(id: number): Promise<boolean> {
    return this.files.delete(id);
  }

  // Leads Pipeline methods
  async getLeads(): Promise<Lead[]> {
    return Array.from(this.leads.values());
  }

  async getLead(id: string): Promise<Lead | undefined> {
    return this.leads.get(id);
  }

  async getLeadsByStage(stage: string): Promise<Lead[]> {
    return Array.from(this.leads.values()).filter(l => l.currentStage === stage);
  }

  async getLeadsByAssignee(userId: number): Promise<Lead[]> {
    return Array.from(this.leads.values()).filter(l => l.assignedPlanner === userId);
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const id = crypto.randomUUID();
    const lead: Lead = {
      ...insertLead,
      id,
      contactEmail: insertLead.contactEmail ?? null,
      contactPhone: insertLead.contactPhone ?? null,
      eventType: insertLead.eventType ?? null,
      eventDate: insertLead.eventDate ?? null,
      budgetEstimate: insertLead.budgetEstimate ?? null,
      expectedRevenue: insertLead.expectedRevenue ?? null,
      estimatedCost: insertLead.estimatedCost ?? null,
      expectedProfitAmount: insertLead.expectedProfitAmount ?? null,
      expectedProfitPercentage: insertLead.expectedProfitPercentage ?? null,
      expectedWeightedProfit: insertLead.expectedWeightedProfit ?? null,
      profitMode: insertLead.profitMode ?? "manual",
      profitNotes: insertLead.profitNotes ?? null,
      eventDates: insertLead.eventDates ?? null,
      currentStage: insertLead.currentStage ?? "New",
      probability: insertLead.probability ?? "0",
      status: insertLead.status ?? "active",
      source: insertLead.source ?? null,
      owner: insertLead.owner ?? null,
      proposalSentAt: insertLead.proposalSentAt ?? null,
      wonLostReason: insertLead.wonLostReason ?? null,
      clientPreference: insertLead.clientPreference ?? null,
      communicationPreference: insertLead.communicationPreference ?? null,
      decisionMaker: insertLead.decisionMaker ?? null,
      importantNotes: insertLead.importantNotes ?? null,
      riskNotes: insertLead.riskNotes ?? null,
      notes: insertLead.notes ?? null,
      lastContactDate: insertLead.lastContactDate ?? null,
      nextFollowUpDate: insertLead.nextFollowUpDate ?? null,
      assignedPlanner: insertLead.assignedPlanner ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.leads.set(id, lead);
    return lead;
  }

  async updateLead(id: string, updateData: Partial<InsertLead>): Promise<Lead | undefined> {
    const lead = this.leads.get(id);
    if (!lead) return undefined;
    
    const updatedLead = { ...lead, ...updateData, updatedAt: new Date() };
    this.leads.set(id, updatedLead);
    return updatedLead;
  }

  async deleteLead(id: string): Promise<boolean> {
    return this.leads.delete(id);
  }

  // Budget methods
  async getBudgetByWedding(weddingId: number): Promise<BudgetItem[]> {
    return Array.from(this.budgetItems.values()).filter(b => b.weddingId === weddingId);
  }

  async createBudgetItem(insertItem: InsertBudgetItem): Promise<BudgetItem> {
    const id = this.currentId++;
    const item: BudgetItem = {
      ...insertItem,
      id,
      vendorId: insertItem.vendorId ?? null,
      eventId: insertItem.eventId ?? null,
      estimatedCost: insertItem.estimatedCost ?? null,
      actualCost: insertItem.actualCost ?? null,
      paidAmount: insertItem.paidAmount ?? 0,
      status: insertItem.status ?? "pending",
      paymentDueDate: insertItem.paymentDueDate ?? null,
      paymentStatus: insertItem.paymentStatus ?? "pending",
      notes: insertItem.notes ?? null,
      createdAt: new Date(),
    };
    this.budgetItems.set(id, item);
    return item;
  }

  async updateBudgetItem(id: number, updateData: Partial<InsertBudgetItem>): Promise<BudgetItem | undefined> {
    const item = this.budgetItems.get(id);
    if (!item) return undefined;
    const updatedItem = { ...item, ...updateData };
    this.budgetItems.set(id, updatedItem);
    return updatedItem;
  }

  // Payment methods
  async getPaymentsByWedding(weddingId: number): Promise<Payment[]> {
    return Array.from(this.paymentsMap.values()).filter((p) => p.weddingId === weddingId);
  }

  async getPayment(id: number): Promise<Payment | undefined> {
    return this.paymentsMap.get(id);
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const id = this.currentId++;
    const record: Payment = {
      id,
      weddingId: payment.weddingId,
      vendorId: payment.vendorId ?? null,
      budgetItemId: payment.budgetItemId ?? null,
      amount: payment.amount,
      paymentDate: payment.paymentDate,
      paymentMethod: payment.paymentMethod ?? null,
      transactionId: payment.transactionId ?? null,
      notes: payment.notes ?? null,
      createdAt: new Date(),
    };
    this.paymentsMap.set(id, record);
    return record;
  }

  async updatePayment(id: number, updateData: Partial<InsertPayment>): Promise<Payment | undefined> {
    const payment = this.paymentsMap.get(id);
    if (!payment) return undefined;
    const updated = { ...payment, ...updateData };
    this.paymentsMap.set(id, updated);
    return updated;
  }

  async deletePayment(id: number): Promise<boolean> {
    return this.paymentsMap.delete(id);
  }

  // Guest-event attendance methods
  async getAttendanceByEvent(eventId: number): Promise<GuestEvent[]> {
    return Array.from(this.guestEventsMap.values()).filter((ge) => ge.eventId === eventId);
  }

  async createGuestEvent(data: InsertGuestEvent): Promise<GuestEvent> {
    const id = this.currentId++;
    const record: GuestEvent = {
      id,
      guestId: data.guestId,
      eventId: data.eventId,
      attending: data.attending ?? false,
    };
    this.guestEventsMap.set(id, record);
    return record;
  }

  async updateGuestEvent(id: number, data: Partial<InsertGuestEvent>): Promise<GuestEvent | undefined> {
    const record = this.guestEventsMap.get(id);
    if (!record) return undefined;
    const updated = { ...record, ...data };
    this.guestEventsMap.set(id, updated);
    return updated;
  }

  async deleteGuestEvent(id: number): Promise<boolean> {
    return this.guestEventsMap.delete(id);
  }

  // P&L Entry methods
  async getPnlEntries(): Promise<PnlEntry[]> {
    return Array.from(this.pnlEntries.values());
  }

  async getPnlEntry(id: string): Promise<PnlEntry | undefined> {
    return this.pnlEntries.get(id);
  }

  async getPnlEntriesByLead(leadId: string): Promise<PnlEntry[]> {
    return Array.from(this.pnlEntries.values()).filter(p => p.leadId === leadId);
  }

  async createPnlEntry(insertEntry: InsertPnlEntry): Promise<PnlEntry> {
    const revenue = Number(insertEntry.revenue ?? 0);
    const expenses = Number(insertEntry.expenses ?? 0);
    const netProfit = revenue - expenses;
    const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
    const entry: PnlEntry = { 
      ...insertEntry, 
      id: crypto.randomUUID(),
      eventName: insertEntry.eventName ?? null,
      leadId: insertEntry.leadId ?? null,
      revenue: String(revenue),
      expenses: String(expenses),
      netProfit: String(netProfit),
      profitMargin: String(profitMargin),
      dateRange: insertEntry.dateRange ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.pnlEntries.set(entry.id, entry);
    return entry;
  }

  async updatePnlEntry(id: string, updateData: Partial<InsertPnlEntry>): Promise<PnlEntry | undefined> {
    const entry = this.pnlEntries.get(id);
    if (!entry) return undefined;
    const revenue = Number(updateData.revenue ?? entry.revenue ?? 0);
    const expenses = Number(updateData.expenses ?? entry.expenses ?? 0);
    const netProfit = revenue - expenses;
    const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
    
    const updatedEntry = { 
      ...entry, 
      ...updateData,
      revenue: String(revenue),
      expenses: String(expenses),
      netProfit: String(netProfit),
      profitMargin: String(profitMargin),
      updatedAt: new Date(),
    };
    this.pnlEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async deletePnlEntry(id: string): Promise<boolean> {
    return this.pnlEntries.delete(id);
  }

  async createActivityLog(insertLog: InsertActivityLog): Promise<ActivityLog> {
    const id = this.currentId++;
    const log: ActivityLog = {
      ...insertLog,
      id,
      actorUserId: insertLog.actorUserId ?? null,
      weddingId: insertLog.weddingId ?? null,
      before: insertLog.before ?? null,
      after: insertLog.after ?? null,
      metadata: insertLog.metadata ?? null,
      createdAt: new Date(),
    };
    this.activityLogs.set(id, log);
    return log;
  }

  async getActivityLogsByWedding(weddingId: number): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values())
      .filter(log => log.weddingId === weddingId)
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  }

  async getActivityLogsByEntity(entityType: string, entityId: string): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values())
      .filter(log => log.entityType === entityType && log.entityId === entityId)
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  }

  async getRecentActivityLogs(limit = 50): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values())
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
      .slice(0, limit);
  }

  async getConsultationLeads(): Promise<ConsultationLead[]> {
    return Array.from(this.consultationLeadsMap.values())
      .sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  }

  async getConsultationLead(id: string): Promise<ConsultationLead | undefined> {
    return this.consultationLeadsMap.get(id);
  }

  async createConsultationLead(lead: InsertConsultationLead): Promise<ConsultationLead> {
    const id = crypto.randomUUID();
    const now = new Date();
    const record: ConsultationLead = {
      ...lead,
      id,
      status: lead.status ?? "new_lead",
      email: lead.email ?? null,
      weddingDate: lead.weddingDate ?? null,
      guestCount: lead.guestCount ?? null,
      destination: lead.destination ?? null,
      budget: lead.budget ?? null,
      source: lead.source ?? null,
      assignedTo: lead.assignedTo ?? null,
      notes: lead.notes ?? null,
      discoveryCallDate: lead.discoveryCallDate ?? null,
      consultationDate: lead.consultationDate ?? null,
      paymentStatus: lead.paymentStatus ?? "pending",
      paymentAmount: lead.paymentAmount ?? null,
      paymentRef: lead.paymentRef ?? null,
      reportNotes: lead.reportNotes ?? null,
      proposalSentAt: lead.proposalSentAt ?? null,
      lostReason: lead.lostReason ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.consultationLeadsMap.set(id, record);
    return record;
  }

  async updateConsultationLead(id: string, lead: Partial<InsertConsultationLead>): Promise<ConsultationLead | undefined> {
    const existing = this.consultationLeadsMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...lead, updatedAt: new Date() };
    this.consultationLeadsMap.set(id, updated);
    return updated;
  }

  async deleteConsultationLead(id: string): Promise<boolean> {
    return this.consultationLeadsMap.delete(id);
  }
  async createAgentAction(data: InsertAgentAction): Promise<AgentAction> {
    const id = crypto.randomUUID();
    const action: AgentAction = {
      id,
      name: data.name,
      description: data.description ?? null,
      level: data.level,
      riskScore: data.riskScore ?? 5,
      entityType: data.entityType,
      entityId: data.entityId,
      weddingId: data.weddingId ?? null,
      payload: (data.payload ?? {}) as Record<string, unknown>,
      status: data.status ?? 'pending',
      createdBy: data.createdBy ?? null,
      approvedBy: data.approvedBy ?? null,
      executedAt: data.executedAt ?? null,
      createdAt: new Date(),
    };
    this.agentActionsMap.set(id, action);
    return action;
  }

  async getAgentActions(filters?: { status?: string; weddingId?: number; entityType?: string }): Promise<AgentAction[]> {
    let results = Array.from(this.agentActionsMap.values());
    if (filters?.status) results = results.filter(a => a.status === filters.status);
    if (filters?.weddingId !== undefined) results = results.filter(a => a.weddingId === filters.weddingId);
    if (filters?.entityType) results = results.filter(a => a.entityType === filters.entityType);
    return results.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  }

  async getAgentAction(id: string): Promise<AgentAction | undefined> {
    return this.agentActionsMap.get(id);
  }

  async updateAgentActionStatus(id: string, status: string, approvedBy?: number, executedAt?: Date): Promise<AgentAction | undefined> {
    const action = this.agentActionsMap.get(id);
    if (!action) return undefined;
    const updated: AgentAction = {
      ...action,
      status,
      approvedBy: approvedBy ?? action.approvedBy,
      executedAt: executedAt ?? action.executedAt,
    };
    this.agentActionsMap.set(id, updated);
    return updated;
  }

  // ─── V1 PSPL CRM Leads ──────────────────────────────────────────────────────

  async createPsplLead(data: InsertPsplLead): Promise<PsplLead> {
    const id = this.currentId++;
    const lead: PsplLead = {
      id,
      brideName: data.brideName,
      groomName: data.groomName,
      familyName: data.familyName ?? null,
      phone: data.phone ?? null,
      email: data.email ?? null,
      leadSource: data.leadSource ?? "other",
      weddingCity: data.weddingCity ?? null,
      weddingDestination: data.weddingDestination ?? null,
      expectedDateFrom: data.expectedDateFrom ?? null,
      expectedDateTo: data.expectedDateTo ?? null,
      budgetMin: data.budgetMin ?? null,
      budgetMax: data.budgetMax ?? null,
      status: data.status ?? "new",
      leadTemperature: data.leadTemperature ?? "cold",
      planningFeeQuoted: data.planningFeeQuoted ?? null,
      nextFollowUpDate: data.nextFollowUpDate ?? null,
      lastInteractionSummary: data.lastInteractionSummary ?? null,
      notes: data.notes ?? null,
      assignedTo: data.assignedTo ?? null,
      createdAt: new Date(),
    };
    this.psplLeadsMap.set(id, lead);
    return lead;
  }

  async getPsplLeads(filters?: { status?: string; temperature?: string }): Promise<PsplLead[]> {
    let results = Array.from(this.psplLeadsMap.values());
    if (filters?.status) results = results.filter(l => l.status === filters.status);
    if (filters?.temperature) results = results.filter(l => l.leadTemperature === filters.temperature);
    return results.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  }

  async getPsplLead(id: number): Promise<PsplLead | undefined> {
    return this.psplLeadsMap.get(id);
  }

  async updatePsplLead(id: number, data: Partial<InsertPsplLead>): Promise<PsplLead> {
    const existing = this.psplLeadsMap.get(id);
    if (!existing) throw new Error(`PsplLead ${id} not found`);
    const updated = { ...existing, ...data };
    this.psplLeadsMap.set(id, updated);
    return updated;
  }

  async deletePsplLead(id: number): Promise<void> {
    this.psplLeadsMap.delete(id);
  }

  // ─── Payment Schedules ───────────────────────────────────────────────────────

  async createPaymentSchedule(data: InsertPaymentSchedule): Promise<PaymentSchedule> {
    const id = this.currentId++;
    const ps: PaymentSchedule = {
      id,
      weddingId: data.weddingId ?? null,
      leadId: data.leadId ?? null,
      type: data.type ?? "other",
      description: data.description ?? null,
      amount: data.amount ?? 0,
      paidAmount: data.paidAmount ?? 0,
      dueDate: data.dueDate ?? null,
      status: data.status ?? "pending",
      notes: data.notes ?? null,
      createdAt: new Date(),
    };
    this.paymentScheduleMap.set(id, ps);
    return ps;
  }

  async getPaymentSchedules(filters?: { weddingId?: number; leadId?: number }): Promise<PaymentSchedule[]> {
    let results = Array.from(this.paymentScheduleMap.values());
    if (filters?.weddingId !== undefined) results = results.filter(p => p.weddingId === filters.weddingId);
    if (filters?.leadId !== undefined) results = results.filter(p => p.leadId === filters.leadId);
    return results;
  }

  async updatePaymentSchedule(id: number, data: Partial<InsertPaymentSchedule>): Promise<PaymentSchedule> {
    const existing = this.paymentScheduleMap.get(id);
    if (!existing) throw new Error(`PaymentSchedule ${id} not found`);
    const updated = { ...existing, ...data };
    this.paymentScheduleMap.set(id, updated);
    return updated;
  }

  // ─── Budget Summaries ────────────────────────────────────────────────────────

  async createBudget(data: InsertBudget): Promise<Budget> {
    const id = this.currentId++;
    const b: Budget = {
      id,
      weddingId: data.weddingId,
      totalClientBudget: data.totalClientBudget ?? null,
      planningFee: data.planningFee ?? null,
      planningFeePaid: data.planningFeePaid ?? 0,
      vendorBudget: data.vendorBudget ?? null,
      totalVendorPaid: data.totalVendorPaid ?? 0,
      totalVendorDue: data.totalVendorDue ?? 0,
      profitMargin: data.profitMargin ?? null,
      notes: data.notes ?? null,
      updatedAt: new Date(),
    };
    this.budgetsMap.set(id, b);
    return b;
  }

  async getBudgetSummary(weddingId: number): Promise<Budget | undefined> {
    return Array.from(this.budgetsMap.values()).find(b => b.weddingId === weddingId);
  }

  async upsertBudget(weddingId: number, data: Partial<InsertBudget>): Promise<Budget> {
    const existing = await this.getBudgetSummary(weddingId);
    if (existing) {
      const updated = { ...existing, ...data, weddingId, updatedAt: new Date() };
      this.budgetsMap.set(existing.id, updated);
      return updated;
    }
    return this.createBudget({ weddingId, ...data } as InsertBudget);
  }

  // ─── AI Notes ───────────────────────────────────────────────────────────────

  async createAiNote(data: InsertAiNote): Promise<AiNote> {
    const id = this.currentId++;
    const note: AiNote = {
      id,
      rawInput: data.rawInput,
      parsedOutput: data.parsedOutput ?? null,
      linkedLeadId: data.linkedLeadId ?? null,
      linkedWeddingId: data.linkedWeddingId ?? null,
      actionItems: data.actionItems ?? null,
      followUpDate: data.followUpDate ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.aiNotesMap.set(id, note);
    return note;
  }

  async getAiNotes(filters?: { weddingId?: number; leadId?: number }): Promise<AiNote[]> {
    let results = Array.from(this.aiNotesMap.values());
    if (filters?.weddingId !== undefined) results = results.filter(n => n.linkedWeddingId === filters.weddingId);
    if (filters?.leadId !== undefined) results = results.filter(n => n.linkedLeadId === filters.leadId);
    return results.sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
  }

  // ─── Dashboard ───────────────────────────────────────────────────────────────

  async getDashboardSummary() {
    const allWeddings = Array.from(this.weddings.values());
    const activeWeddings = allWeddings.filter(w => w.status !== "completed" && w.status !== "archived");
    const allPsplLeads = Array.from(this.psplLeadsMap.values());
    const activeLeads = allPsplLeads.filter(l => l.status !== "won" && l.status !== "lost");
    const hotLeads = allPsplLeads.filter(l => l.leadTemperature === "hot");
    const allPaymentSchedules = Array.from(this.paymentScheduleMap.values());
    const today = new Date().toISOString().split("T")[0];
    const overduePayments = allPaymentSchedules.filter(p => p.status === "pending" && p.dueDate && p.dueDate < today);
    const pendingPayments = allPaymentSchedules.filter(p => p.status === "pending");
    const allTasks = Array.from(this.tasks.values());
    const openTasks = allTasks.filter(t => t.status !== "completed");
    const highPriorityTasks = openTasks.filter(t => t.priority === "high").slice(0, 5);

    return {
      activeWeddingsCount: activeWeddings.length,
      activeLeadsCount: activeLeads.length,
      hotLeadsCount: hotLeads.length,
      pendingPaymentsTotal: pendingPayments.reduce((sum, p) => sum + (p.amount - (p.paidAmount ?? 0)), 0),
      overduePaymentsTotal: overduePayments.reduce((sum, p) => sum + (p.amount - (p.paidAmount ?? 0)), 0),
      openTasksCount: openTasks.length,
      recentLeads: allPsplLeads.slice(0, 5),
      overduePayments: overduePayments.slice(0, 5),
      highPriorityTasks,
    };
  }

  async getFounderDashboard() {
    const allWeddings = Array.from(this.weddings.values());
    const allPsplLeads = Array.from(this.psplLeadsMap.values());
    const allPaymentSchedules = Array.from(this.paymentScheduleMap.values());
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
    const revenueThisMonth = allPaymentSchedules
      .filter(p => p.status === "paid" && p.createdAt && p.createdAt.toISOString().split("T")[0] >= monthStart)
      .reduce((sum, p) => sum + (p.paidAmount ?? 0), 0);
    const pendingPaymentsTotal = allPaymentSchedules
      .filter(p => p.status === "pending")
      .reduce((sum, p) => sum + (p.amount - (p.paidAmount ?? 0)), 0);
    const clientRisks = allWeddings.filter(w => w.riskNotes && w.riskNotes.trim() !== "");
    const fourteenDaysAgo = new Date(today);
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    const fourteenDaysAgoStr = fourteenDaysAgo.toISOString().split("T")[0];
    const deadLeads = allPsplLeads.filter(l =>
      l.status !== "won" && l.status !== "lost" &&
      (!l.nextFollowUpDate || l.nextFollowUpDate < fourteenDaysAgoStr)
    );
    const highValueOpportunities = allPsplLeads.filter(l =>
      l.leadTemperature === "hot" && l.budgetMax && l.budgetMax >= 1500000
    );

    return {
      revenueThisMonth,
      pendingPaymentsTotal,
      clientRisks,
      deadLeads,
      highValueOpportunities,
    };
  }
}

// Use DatabaseStorage if DATABASE_URL is available, otherwise fallback to MemStorage
import { DatabaseStorage } from "./database";

// Initialize empty in-memory storage for local preview only.
const memStorage = new MemStorage();

export const storage = process.env.DATABASE_URL ? new DatabaseStorage() : memStorage;
