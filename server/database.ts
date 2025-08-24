import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { 
  users, weddings, events, guests, vendors, weddingVendors, 
  tasks, files, leadsPipeline, budgetItems, payments, pnlEntries,
  type User, type InsertUser, type Wedding, type InsertWedding,
  type Event, type InsertEvent, type Guest, type InsertGuest,
  type Vendor, type InsertVendor, type Task, type InsertTask,
  type File, type InsertFile, type Lead, type InsertLead,
  type BudgetItem, type InsertBudgetItem, type PnlEntry, type InsertPnlEntry
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";
import type { IStorage } from "./storage";

// Database connection
const databaseUrl = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_pRthYS9Hv0sQ@ep-plain-bar-afkud7z5.c-2.us-west-2.aws.neon.tech/neondb?sslmode=require";
const client = postgres(databaseUrl);
export const db = drizzle(client);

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

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  // Wedding methods
  async getWeddings(): Promise<Wedding[]> {
    return await db.select().from(weddings).orderBy(desc(weddings.createdAt));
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
    const result = await db.delete(guests).where(eq(guests.id, id));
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

  async updateVendor(id: number, vendor: Partial<InsertVendor>): Promise<Vendor | undefined> {
    const result = await db.update(vendors).set(vendor).where(eq(vendors.id, id)).returning();
    return result[0];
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
    const result = await db.delete(tasks).where(eq(tasks.id, id));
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
    const result = await db.delete(files).where(eq(files.id, id));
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

  async getLeadsByAssignee(userId: string): Promise<Lead[]> {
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
}