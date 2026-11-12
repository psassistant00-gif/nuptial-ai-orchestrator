import { pgTable, text, serial, integer, boolean, timestamp, jsonb, date, uuid, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table with roles
export const users = pgTable("pspl_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("client"), // admin, partner, wedding_planner_executive, client, vendor
  assignedEvents: text("assigned_events").array(), // Event IDs user has access to
  permissions: jsonb("permissions"), // Custom permissions object
  createdAt: timestamp("created_at").defaultNow(),
});

// Weddings table
export const weddings = pgTable("pspl_weddings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  groomName: text("groom_name").notNull(),
  brideName: text("bride_name").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  venue: text("venue").notNull(),
  totalGuests: integer("total_guests").default(0),
  status: text("status").notNull().default("planning"), // planning, confirmed, completed
  plannerId: integer("planner_id").references(() => users.id),
  clientId: integer("client_id").references(() => users.id),
  clientPreference: text("client_preference"),
  communicationPreference: text("communication_preference"),
  decisionMaker: text("decision_maker"),
  importantNotes: text("important_notes"),
  riskNotes: text("risk_notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Events table for 2-day modular events
export const events = pgTable("pspl_events", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  name: text("name").notNull(),
  day: integer("day").notNull(), // 1 or 2
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  decorTheme: text("decor_theme"),
  expectedGuests: integer("expected_guests").default(0),
  status: text("status").default("planned"), // planned, confirmed, completed
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Guests table
export const guests = pgTable("pspl_guests", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  familySize: integer("family_size").default(1),
  rsvpStatus: text("rsvp_status").default("pending"), // pending, confirmed, declined
  dietaryPreferences: text("dietary_preferences"),
  notes: text("notes"),
  familySide: text("family_side").default("common"),
  city: text("city"),
  arrivalStatus: text("arrival_status").default("unknown"),
  departureStatus: text("departure_status"),
  roomRequired: boolean("room_required").default(false),
  roomAllocated: text("room_allocated"),
  pickupRequired: boolean("pickup_required").default(false),
  dropRequired: boolean("drop_required").default(false),
  vipFlag: boolean("vip_flag").default(false),
  specialHandlingNotes: text("special_handling_notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Guest Event mapping for event-specific attendance
export const guestEvents = pgTable("pspl_guest_events", {
  id: serial("id").primaryKey(),
  guestId: integer("guest_id").references(() => guests.id).notNull(),
  eventId: integer("event_id").references(() => events.id).notNull(),
  attending: boolean("attending").default(false),
});

// Vendors table
export const vendors = pgTable("pspl_vendors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // catering, decoration, photography, etc.
  contactPerson: text("contact_person"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  status: text("status").default("pending"), // pending, confirmed, contracted
  notes: text("notes"),
  reliabilityNotes: text("reliability_notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Wedding Vendor assignments
export const weddingVendors = pgTable("pspl_wedding_vendors", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  eventId: integer("event_id").references(() => events.id),
  contractAmount: integer("contract_amount"),
  status: text("status").default("assigned"), // assigned, confirmed, completed
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tasks table
export const tasks = pgTable("pspl_tasks", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  eventId: integer("event_id").references(() => events.id),
  title: text("title").notNull(),
  description: text("description"),
  assignedTo: integer("assigned_to").references(() => users.id),
  dueDate: date("due_date"),
  priority: text("priority").default("medium"), // low, medium, high
  status: text("status").default("pending"), // pending, in_progress, completed
  createdAt: timestamp("created_at").defaultNow(),
});

// Files table for document management
export const files = pgTable("pspl_files", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  eventId: integer("event_id").references(() => events.id),
  vendorId: integer("vendor_id").references(() => vendors.id),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  uploadedBy: integer("uploaded_by").references(() => users.id),
  category: text("category"), // contract, photo, design, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Budget tracker table
export const budgetItems = pgTable("pspl_budget_items", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id),
  eventId: integer("event_id").references(() => events.id),
  category: text("category").notNull(), // venue, catering, decoration, etc.
  description: text("description").notNull(),
  estimatedCost: integer("estimated_cost"),
  actualCost: integer("actual_cost"),
  paidAmount: integer("paid_amount").default(0),
  status: text("status").default("pending"), // pending, approved, paid
  paymentDueDate: date("payment_due_date"),
  paymentStatus: text("payment_status").default("pending"), // pending, partial, paid, overdue
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payment tracking table
export const payments = pgTable("pspl_payments", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id),
  budgetItemId: integer("budget_item_id").references(() => budgetItems.id),
  amount: integer("amount").notNull(),
  paymentDate: date("payment_date").notNull(),
  paymentMethod: text("payment_method"), // cash, card, transfer, check
  transactionId: text("transaction_id"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Telegram automation templates
export const telegramTemplates = pgTable("pspl_telegram_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  messageType: text("message_type").notNull(), // save_date, reminder, confirmation, update
  template: text("template").notNull(),
  variables: text("variables").array(), // placeholders like {guest_name}, {event_name}
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Telegram messages log (replacing WhatsApp for free integration)
export const telegramMessages = pgTable("pspl_telegram_messages", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  guestId: integer("guest_id").references(() => guests.id),
  message: text("message").notNull(),
  messageType: text("message_type").notNull(), // reminder, confirmation, update, save_date
  status: text("status").default("pending"), // pending, sent, delivered, failed
  telegramChatId: text("telegram_chat_id"), // guest's telegram chat ID
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Leads Pipeline for sales forecasting and revenue tracking
export const leadsPipeline = pgTable("pspl_leads_pipeline", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientName: text("client_name").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  eventType: text("event_type"),
  eventDate: date("event_date"),
  budgetEstimate: numeric("budget_estimate"),
  expectedRevenue: numeric("expected_revenue"),
  estimatedCost: numeric("estimated_cost"),
  expectedProfitAmount: numeric("expected_profit_amount"),
  expectedProfitPercentage: numeric("expected_profit_percentage"),
  expectedWeightedProfit: numeric("expected_weighted_profit"),
  profitMode: text("profit_mode").default("manual"),
  profitNotes: text("profit_notes"),
  eventDates: jsonb("event_dates"),
  currentStage: text("current_stage"), // New, Call Booked, Proposal Sent, Follow-Up, Won, Lost
  probability: numeric("probability"), // 0 to 1
  status: text("status"), // active, won, lost
  source: text("source"), // referral, website, social media, etc.
  owner: text("owner"),
  proposalSentAt: timestamp("proposal_sent_at"),
  wonLostReason: text("won_lost_reason"),
  clientPreference: text("client_preference"),
  communicationPreference: text("communication_preference"),
  decisionMaker: text("decision_maker"),
  importantNotes: text("important_notes"),
  riskNotes: text("risk_notes"),
  notes: text("notes"),
  lastContactDate: timestamp("last_contact_date"),
  nextFollowUpDate: timestamp("next_follow_up_date"),
  assignedPlanner: integer("assigned_planner").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// P&L Entries for profit and loss tracking
export const pnlEntries = pgTable("pspl_pnl_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventName: text("event_name"),
  leadId: uuid("lead_id").references(() => leadsPipeline.id),
  revenue: numeric("revenue"),
  expenses: numeric("expenses"),
  netProfit: numeric("net_profit"), // Generated column
  profitMargin: numeric("profit_margin"), // Generated column
  dateRange: text("date_range"), // Using text for daterange type compatibility
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Client access table for future beta features
export const clientAccess = pgTable("pspl_client_access", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientEmail: text("client_email").notNull(),
  leadId: uuid("lead_id").references(() => leadsPipeline.id),
  accessToken: text("access_token").notNull(),
  permissions: jsonb("permissions"), // specific client permissions
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Document uploads for client portal
export const clientDocuments = pgTable("pspl_client_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  leadId: uuid("lead_id").references(() => leadsPipeline.id),
  documentType: text("document_type").notNull(), // outfit, invitation, contract, etc.
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  uploadedBy: text("uploaded_by"), // client or planner
  status: text("status").default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Screenshot surveillance for security monitoring
export const screenshotLogs = pgTable("pspl_screenshot_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id),
  screenName: text("screen_name"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  triggerType: text("trigger_type"), // blur, printscr, devtools, etc.
  possibleContentHash: text("possible_content_hash"),
  imageUrl: text("image_url"),
  aiFlag: text("ai_flag"), // clean, moderate, red_flag
  reviewed: boolean("reviewed").default(false),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
});

// Client access tracking for heatmap analytics
export const clientAccessLogs = pgTable("pspl_client_access_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  leadId: uuid("lead_id").references(() => leadsPipeline.id),
  sessionId: text("session_id").notNull(),
  pageUrl: text("page_url"),
  action: text("action"), // click, scroll, hover, focus
  element: text("element"), // CSS selector or element description
  coordinates: jsonb("coordinates"), // x, y position
  timeSpent: integer("time_spent"), // seconds
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Admin security alerts
export const securityAlerts = pgTable("pspl_security_alerts", {
  id: uuid("id").primaryKey().defaultRandom(),
  alertType: text("alert_type").notNull(), // red_flag_screenshot, suspicious_access, etc.
  severity: text("severity").notNull(), // low, medium, high, critical
  userId: integer("user_id").references(() => users.id),
  message: text("message").notNull(),
  metadata: jsonb("metadata"), // Additional context data
  resolved: boolean("resolved").default(false),
  resolvedBy: integer("resolved_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Consultation Funnel — Wedding Strategy Session leads
export const consultationLeads = pgTable("pspl_consultation_leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  // Contact
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  // Wedding details
  weddingDate: date("wedding_date"),
  guestCount: integer("guest_count"),
  destination: text("destination"),
  budget: text("budget"),
  // Pipeline
  status: text("status").notNull().default("new_lead"),
  // new_lead | discovery_scheduled | discovery_done | consultation_offered
  // | consultation_paid | consultation_delivered | proposal_sent | planning_signed | lost
  source: text("source"), // instagram, whatsapp, referral, website, etc.
  assignedTo: text("assigned_to"), // Pankhury / Mitika / etc.
  notes: text("notes"),
  // Consultation session
  discoveryCallDate: timestamp("discovery_call_date"),
  consultationDate: timestamp("consultation_date"),
  paymentStatus: text("payment_status").default("pending"), // pending | received | refunded
  paymentAmount: integer("payment_amount"),
  paymentRef: text("payment_ref"),
  // Report / proposal
  reportNotes: text("report_notes"),
  proposalSentAt: timestamp("proposal_sent_at"),
  lostReason: text("lost_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const activityLogs = pgTable("pspl_activity_logs", {
  id: serial("id").primaryKey(),
  actorUserId: integer("actor_user_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  weddingId: integer("wedding_id").references(() => weddings.id),
  before: jsonb("before"),
  after: jsonb("after"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const agentActions = pgTable("pspl_agent_actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  description: text("description"),
  level: text("level").notNull(),           // AgentActionLevel
  riskScore: integer("risk_score").notNull().default(5),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  weddingId: integer("wedding_id").references(() => weddings.id),
  payload: jsonb("payload").notNull().default({}),
  status: text("status").notNull().default("pending"),
  createdBy: integer("created_by").references(() => users.id),
  approvedBy: integer("approved_by").references(() => users.id),
  executedAt: timestamp("executed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const insertAgentActionSchema = createInsertSchema(agentActions).omit({
  id: true,
  createdAt: true,
})

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertWeddingSchema = createInsertSchema(weddings).omit({
  id: true,
  createdAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const insertGuestSchema = createInsertSchema(guests).omit({
  id: true,
  createdAt: true,
});

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export const insertFileSchema = createInsertSchema(files).omit({
  id: true,
  createdAt: true,
});

export const insertBudgetItemSchema = createInsertSchema(budgetItems).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertWeddingVendorSchema = createInsertSchema(weddingVendors).omit({
  id: true,
  createdAt: true,
});

export const insertGuestEventSchema = createInsertSchema(guestEvents).omit({
  id: true,
});

export const insertTelegramTemplateSchema = createInsertSchema(telegramTemplates).omit({
  id: true,
  createdAt: true,
});

export const insertLeadsPipelineSchema = createInsertSchema(leadsPipeline).omit({
  id: true,
  createdAt: true,
});

export const insertPnlEntrySchema = createInsertSchema(pnlEntries).omit({
  id: true,
  createdAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true,
});

export const insertConsultationLeadSchema = createInsertSchema(consultationLeads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// ─── V1 Tables ───────────────────────────────────────────────────────────────

export const psplLeads = pgTable("pspl_leads", {
  id: serial("id").primaryKey(),
  brideName: text("bride_name").notNull(),
  groomName: text("groom_name").notNull(),
  familyName: text("family_name"),
  phone: text("phone"),
  email: text("email"),
  leadSource: text("lead_source").default("other"),
  weddingCity: text("wedding_city"),
  weddingDestination: text("wedding_destination"),
  expectedDateFrom: date("expected_date_from"),
  expectedDateTo: date("expected_date_to"),
  budgetMin: integer("budget_min"),
  budgetMax: integer("budget_max"),
  status: text("status").notNull().default("new"),
  leadTemperature: text("lead_temperature").default("cold"),
  planningFeeQuoted: integer("planning_fee_quoted"),
  nextFollowUpDate: date("next_follow_up_date"),
  lastInteractionSummary: text("last_interaction_summary"),
  notes: text("notes"),
  assignedTo: integer("assigned_to"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const paymentSchedule = pgTable("pspl_payment_schedule", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id),
  leadId: integer("lead_id"),
  type: text("type").notNull().default("other"),
  description: text("description"),
  amount: integer("amount").notNull().default(0),
  paidAmount: integer("paid_amount").default(0),
  dueDate: date("due_date"),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const budgets = pgTable("pspl_budgets", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").references(() => weddings.id).notNull(),
  totalClientBudget: integer("total_client_budget"),
  planningFee: integer("planning_fee"),
  planningFeePaid: integer("planning_fee_paid").default(0),
  vendorBudget: integer("vendor_budget"),
  totalVendorPaid: integer("total_vendor_paid").default(0),
  totalVendorDue: integer("total_vendor_due").default(0),
  profitMargin: integer("profit_margin"),
  notes: text("notes"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const aiNotes = pgTable("pspl_ai_notes", {
  id: serial("id").primaryKey(),
  rawInput: text("raw_input").notNull(),
  parsedOutput: jsonb("parsed_output"),
  linkedLeadId: integer("linked_lead_id"),
  linkedWeddingId: integer("linked_wedding_id"),
  actionItems: jsonb("action_items"),
  followUpDate: date("follow_up_date"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPsplLeadSchema = createInsertSchema(psplLeads).omit({ id: true, createdAt: true });
export const insertPaymentScheduleSchema = createInsertSchema(paymentSchedule).omit({ id: true, createdAt: true });
export const insertBudgetSchema = createInsertSchema(budgets).omit({ id: true, updatedAt: true });
export const insertAiNoteSchema = createInsertSchema(aiNotes).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Wedding = typeof weddings.$inferSelect;
export type InsertWedding = z.infer<typeof insertWeddingSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Guest = typeof guests.$inferSelect;
export type InsertGuest = z.infer<typeof insertGuestSchema>;
export type Vendor = typeof vendors.$inferSelect;
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type File = typeof files.$inferSelect;
export type InsertFile = z.infer<typeof insertFileSchema>;
export type TelegramMessage = typeof telegramMessages.$inferSelect;
export type BudgetItem = typeof budgetItems.$inferSelect;
export type InsertBudgetItem = z.infer<typeof insertBudgetItemSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type WeddingVendor = typeof weddingVendors.$inferSelect;
export type InsertWeddingVendor = z.infer<typeof insertWeddingVendorSchema>;
export type GuestEvent = typeof guestEvents.$inferSelect;
export type InsertGuestEvent = z.infer<typeof insertGuestEventSchema>;
export type TelegramTemplate = typeof telegramTemplates.$inferSelect;
export type InsertTelegramTemplate = z.infer<typeof insertTelegramTemplateSchema>;
export type Lead = typeof leadsPipeline.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadsPipelineSchema>;
export type PnlEntry = typeof pnlEntries.$inferSelect;
export type InsertPnlEntry = z.infer<typeof insertPnlEntrySchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ConsultationLead = typeof consultationLeads.$inferSelect;
export type InsertConsultationLead = z.infer<typeof insertConsultationLeadSchema>;
export type AgentAction = typeof agentActions.$inferSelect;
export type InsertAgentAction = typeof agentActions.$inferInsert;
export type PsplLead = typeof psplLeads.$inferSelect;
export type InsertPsplLead = z.infer<typeof insertPsplLeadSchema>;
export type PaymentSchedule = typeof paymentSchedule.$inferSelect;
export type InsertPaymentSchedule = z.infer<typeof insertPaymentScheduleSchema>;
export type Budget = typeof budgets.$inferSelect;
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type AiNote = typeof aiNotes.$inferSelect;
export type InsertAiNote = z.infer<typeof insertAiNoteSchema>;

// Guest Experience module (docs/GUEST_EXPERIENCE_SPEC.md)
export * from "./guestExperienceSchema";
