import { 
  users, weddings, events, guests, guestEvents, vendors, weddingVendors, 
  tasks, files, telegramMessages, leadsPipeline, budgetItems, payments, pnlEntries,
  type User, type InsertUser, type Wedding, type InsertWedding,
  type Event, type InsertEvent, type Guest, type InsertGuest,
  type Vendor, type InsertVendor, type Task, type InsertTask,
  type File, type InsertFile, type Lead, type InsertLead,
  type BudgetItem, type InsertBudgetItem, type PnlEntry, type InsertPnlEntry
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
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
  updateVendor(id: number, vendor: Partial<InsertVendor>): Promise<Vendor | undefined>;
  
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
  getLeadsByAssignee(userId: string): Promise<Lead[]>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, lead: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: string): Promise<boolean>;
  
  // Budget methods
  getBudgetByWedding(weddingId: number): Promise<BudgetItem[]>;
  createBudgetItem(item: InsertBudgetItem): Promise<BudgetItem>;
  updateBudgetItem(id: number, item: Partial<InsertBudgetItem>): Promise<BudgetItem | undefined>;
  
  // P&L Entry methods
  getPnlEntries(): Promise<PnlEntry[]>;
  getPnlEntry(id: string): Promise<PnlEntry | undefined>;
  getPnlEntriesByLead(leadId: string): Promise<PnlEntry[]>;
  createPnlEntry(entry: InsertPnlEntry): Promise<PnlEntry>;
  updatePnlEntry(id: string, entry: Partial<InsertPnlEntry>): Promise<PnlEntry | undefined>;
  deletePnlEntry(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private weddings: Map<number, Wedding>;
  private events: Map<number, Event>;
  private guests: Map<number, Guest>;
  private vendors: Map<number, Vendor>;
  private weddingVendors: Map<number, any>;
  private tasks: Map<number, Task>;
  private files: Map<number, File>;
  private leads: Map<string, Lead>;
  private budgetItems: Map<number, BudgetItem>;
  private pnlEntries: Map<string, PnlEntry>;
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
    this.pnlEntries = new Map();
    this.currentId = 1;
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample planner user
    const planner: User = {
      id: this.currentId++,
      username: "priya.sharma",
      password: "password123",
      name: "Priya Sharma",
      email: "priya@example.com",
      role: "planner",
      createdAt: new Date(),
    };
    this.users.set(planner.id, planner);

    // Create sample wedding
    const wedding: Wedding = {
      id: this.currentId++,
      title: "Rajesh & Meera's Destination Wedding",
      groomName: "Rajesh",
      brideName: "Meera",
      startDate: "2024-03-15",
      endDate: "2024-03-16",
      venue: "Grand Palace Resort, Udaipur",
      totalGuests: 247,
      status: "planning",
      plannerId: planner.id,
      clientId: planner.id,
      createdAt: new Date(),
    };
    this.weddings.set(wedding.id, wedding);

    // Create sample events
    const day1Events = [
      { name: "Welcome Lunch", startTime: "12:00 PM", endTime: "2:00 PM", expectedGuests: 156 },
      { name: "High Tea", startTime: "4:00 PM", endTime: "6:00 PM", expectedGuests: 89 },
      { name: "Sangeet & Cocktail", startTime: "7:00 PM", endTime: "11:00 PM", expectedGuests: 247 },
      { name: "Semi-Gala Dinner", startTime: "8:30 PM", endTime: "11:30 PM", expectedGuests: 198 }
    ];

    const day2Events = [
      { name: "Haldi Ceremony", startTime: "10:00 AM", endTime: "12:00 PM", expectedGuests: 67 },
      { name: "Lunch during Haldi", startTime: "12:30 PM", endTime: "2:30 PM", expectedGuests: 89 },
      { name: "High Tea", startTime: "4:00 PM", endTime: "6:00 PM", expectedGuests: 112 },
      { name: "Gala Wedding Dinner", startTime: "7:00 PM", endTime: "12:00 AM", expectedGuests: 247 }
    ];

    [...day1Events, ...day2Events].forEach((eventData, index) => {
      const event: Event = {
        id: this.currentId++,
        weddingId: wedding.id,
        name: eventData.name,
        day: index < 4 ? 1 : 2,
        startTime: eventData.startTime,
        endTime: eventData.endTime,
        decorTheme: "Royal theme with gold and maroon accents",
        expectedGuests: eventData.expectedGuests,
        status: "planned",
        notes: null,
        createdAt: new Date(),
      };
      this.events.set(event.id, event);
    });

    // Create sample guests
    const sampleGuests = [
      { name: "Amit Sharma", familySize: 4, rsvpStatus: "confirmed" },
      { name: "Priya Gupta", familySize: 2, rsvpStatus: "pending" },
      { name: "Rajesh Uncle", familySize: 3, rsvpStatus: "confirmed" },
      { name: "Sunita Auntie", familySize: 2, rsvpStatus: "confirmed" },
      { name: "Ravi Uncle", familySize: 1, rsvpStatus: "declined" }
    ];

    sampleGuests.forEach(guestData => {
      const guest: Guest = {
        id: this.currentId++,
        weddingId: wedding.id,
        name: guestData.name,
        email: `${guestData.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        phone: "+91 9876543210",
        familySize: guestData.familySize,
        rsvpStatus: guestData.rsvpStatus,
        dietaryPreferences: "Vegetarian",
        notes: null,
        createdAt: new Date(),
      };
      this.guests.set(guest.id, guest);
    });

    // Create sample vendors
    const sampleVendors = [
      { name: "Royal Caterers Ltd.", category: "catering", status: "confirmed" },
      { name: "Elegant Events Co.", category: "decoration", status: "pending" },
      { name: "Moments Studio", category: "photography", status: "confirmed" },
      { name: "DJ Rhythms", category: "music", status: "confirmed" }
    ];

    sampleVendors.forEach(vendorData => {
      const vendor: Vendor = {
        id: this.currentId++,
        name: vendorData.name,
        category: vendorData.category,
        contactPerson: "Contact Person",
        phone: "+91 9876543210",
        email: `contact@${vendorData.name.toLowerCase().replace(/\s+/g, '')}.com`,
        address: "Udaipur, Rajasthan",
        status: vendorData.status,
        notes: null,
        createdAt: new Date(),
      };
      this.vendors.set(vendor.id, vendor);
    });

    // Create sample tasks
    const sampleTasks = [
      { title: "Confirm floral arrangements", priority: "high", status: "pending", dueDate: "2024-03-10" },
      { title: "Send WhatsApp reminders", priority: "medium", status: "pending", dueDate: "2024-03-12" },
      { title: "Book transportation", priority: "medium", status: "completed", dueDate: "2024-03-08" }
    ];

    sampleTasks.forEach(taskData => {
      const task: Task = {
        id: this.currentId++,
        weddingId: wedding.id,
        eventId: null,
        title: taskData.title,
        description: `Task description for ${taskData.title}`,
        assignedTo: planner.id,
        dueDate: taskData.dueDate,
        priority: taskData.priority,
        status: taskData.status,
        createdAt: new Date(),
      };
      this.tasks.set(task.id, task);
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  // Wedding methods
  async getWeddings(): Promise<Wedding[]> {
    return Array.from(this.weddings.values());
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
    const wedding: Wedding = { ...insertWedding, id, createdAt: new Date() };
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
    const event: Event = { ...insertEvent, id, createdAt: new Date() };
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
    const guest: Guest = { ...insertGuest, id, createdAt: new Date() };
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
    // In a real implementation, this would join with weddingVendors
    return Array.from(this.vendors.values());
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const id = this.currentId++;
    const vendor: Vendor = { ...insertVendor, id, createdAt: new Date() };
    this.vendors.set(id, vendor);
    return vendor;
  }

  async updateVendor(id: number, updateData: Partial<InsertVendor>): Promise<Vendor | undefined> {
    const vendor = this.vendors.get(id);
    if (!vendor) return undefined;
    
    const updated = { ...vendor, ...updateData };
    this.vendors.set(id, updated);
    return updated;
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
    const task: Task = { ...insertTask, id, createdAt: new Date() };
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
    const file: File = { ...insertFile, id, createdAt: new Date() };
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

  async getLeadsByAssignee(userId: string): Promise<Lead[]> {
    return Array.from(this.leads.values()).filter(l => l.assignedTo === userId);
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const id = crypto.randomUUID();
    const lead: Lead = { ...insertLead, id, createdAt: new Date(), updatedAt: new Date() };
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
    const item: BudgetItem = { ...insertItem, id, createdAt: new Date() };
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
    const entry: PnlEntry = { 
      ...insertEntry, 
      createdAt: new Date(),
      netProfit: insertEntry.revenue - insertEntry.expenses,
      profitMargin: insertEntry.revenue > 0 ? ((insertEntry.revenue - insertEntry.expenses) / insertEntry.revenue) * 100 : 0
    };
    this.pnlEntries.set(entry.id, entry);
    return entry;
  }

  async updatePnlEntry(id: string, updateData: Partial<InsertPnlEntry>): Promise<PnlEntry | undefined> {
    const entry = this.pnlEntries.get(id);
    if (!entry) return undefined;
    
    const updatedEntry = { 
      ...entry, 
      ...updateData,
      netProfit: (updateData.revenue || entry.revenue) - (updateData.expenses || entry.expenses),
      profitMargin: (updateData.revenue || entry.revenue) > 0 ? 
        (((updateData.revenue || entry.revenue) - (updateData.expenses || entry.expenses)) / (updateData.revenue || entry.revenue)) * 100 : 0
    };
    this.pnlEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async deletePnlEntry(id: string): Promise<boolean> {
    return this.pnlEntries.delete(id);
  }
}

// Use DatabaseStorage if DATABASE_URL is available, otherwise fallback to MemStorage
import { DatabaseStorage } from "./database";

// Initialize storage with demo data
const memStorage = new MemStorage();

// Add demo data immediately
memStorage.guests.set(1, {
  id: 1,
  weddingId: 1,
  name: "Amit Sharma",
  email: "amit.sharma@example.com",
  phone: "+91-98765-43210",
  category: "family",
  rsvpStatus: "confirmed",
  dietaryRequirements: "vegetarian",
  familySize: 4,
  accommodation: "required",
  createdAt: new Date()
});

memStorage.guests.set(2, {
  id: 2,
  weddingId: 1,
  name: "Pooja Patel",
  email: "pooja.patel@example.com",
  phone: "+91-98765-43211",
  category: "friend",
  rsvpStatus: "pending",
  dietaryRequirements: "non-vegetarian",
  familySize: 2,
  accommodation: "not_required",
  createdAt: new Date()
});

memStorage.guests.set(3, {
  id: 3,
  weddingId: 1,
  name: "Vikram Singh",
  email: "vikram.singh@example.com",
  phone: "+91-98765-43212",
  category: "family",
  rsvpStatus: "confirmed",
  dietaryRequirements: "vegetarian",
  familySize: 6,
  accommodation: "required",
  createdAt: new Date()
});

memStorage.tasks.set(1, {
  id: 1,
  weddingId: 1,
  title: "Finalize catering menu",
  description: "Review and approve the final menu with Royal Caterers",
  assignedTo: "Arjun Patel",
  priority: "high",
  status: "pending",
  dueDate: "2025-08-15",
  category: "catering",
  createdAt: new Date()
});

memStorage.tasks.set(2, {
  id: 2,
  weddingId: 1,
  title: "Book photographer for pre-wedding shoot",
  description: "Schedule and confirm pre-wedding photography session",
  assignedTo: "Arjun Patel",
  priority: "medium",
  status: "in_progress",
  dueDate: "2025-08-20",
  category: "photography",
  createdAt: new Date()
});

memStorage.vendors.set(1, {
  id: 1,
  name: "Royal Caterers Udaipur",
  category: "catering",
  contact: "chef@royalcaterers.com",
  phone: "+91-98765-12345",
  rating: 4.8,
  priceRange: "premium",
  location: "Udaipur, Rajasthan",
  services: ["Traditional Rajasthani cuisine", "Live cooking stations", "Dessert counter"],
  status: "preferred",
  notes: "Excellent for destination weddings"
});

memStorage.vendors.set(2, {
  id: 2,
  name: "Lens & Light Photography",
  category: "photography",
  contact: "bookings@lenslight.com",
  phone: "+91-98765-23456",
  rating: 4.9,
  priceRange: "premium",
  location: "Mumbai, Maharashtra",
  services: ["Wedding photography", "Cinematic videos", "Drone shots"],
  status: "confirmed",
  notes: "Award-winning wedding photographers"
});

export const storage = process.env.DATABASE_URL ? new DatabaseStorage() : memStorage;
