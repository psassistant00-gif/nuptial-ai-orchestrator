import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { telegramService } from "./telegram";
import { whatsappReportService } from "./whatsapp-reports";
import { insertUserSchema, insertWeddingSchema, insertEventSchema, insertGuestSchema, insertVendorSchema, insertTaskSchema, insertLeadsPipelineSchema, insertBudgetItemSchema, insertPnlEntrySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // In production, use proper JWT tokens
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Registration failed" });
    }
  });

  // Wedding routes
  app.get("/api/weddings", async (req, res) => {
    try {
      const { plannerId, clientId } = req.query;
      let weddings;
      
      if (plannerId) {
        weddings = await storage.getWeddingsByPlanner(Number(plannerId));
      } else if (clientId) {
        weddings = await storage.getWeddingsByClient(Number(clientId));
      } else {
        weddings = await storage.getWeddings();
      }
      
      res.json(weddings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch weddings" });
    }
  });

  app.get("/api/weddings/:id", async (req, res) => {
    try {
      const wedding = await storage.getWedding(Number(req.params.id));
      if (!wedding) {
        return res.status(404).json({ message: "Wedding not found" });
      }
      res.json(wedding);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch wedding" });
    }
  });

  app.post("/api/weddings", async (req, res) => {
    try {
      const weddingData = insertWeddingSchema.parse(req.body);
      const wedding = await storage.createWedding(weddingData);
      res.json(wedding);
    } catch (error) {
      res.status(400).json({ message: "Failed to create wedding" });
    }
  });

  app.patch("/api/weddings/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updateData = req.body;
      const wedding = await storage.updateWedding(id, updateData);
      
      if (!wedding) {
        return res.status(404).json({ message: "Wedding not found" });
      }
      
      res.json(wedding);
    } catch (error) {
      res.status(400).json({ message: "Failed to update wedding" });
    }
  });

  // Event routes
  app.get("/api/weddings/:weddingId/events", async (req, res) => {
    try {
      const events = await storage.getEventsByWedding(Number(req.params.weddingId));
      res.json(events);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post("/api/weddings/:weddingId/events", async (req, res) => {
    try {
      const eventData = insertEventSchema.parse({
        ...req.body,
        weddingId: Number(req.params.weddingId)
      });
      const event = await storage.createEvent(eventData);
      res.json(event);
    } catch (error) {
      res.status(400).json({ message: "Failed to create event" });
    }
  });

  app.patch("/api/events/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updateData = req.body;
      const event = await storage.updateEvent(id, updateData);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      res.json(event);
    } catch (error) {
      res.status(400).json({ message: "Failed to update event" });
    }
  });

  // Guest routes
  app.get("/api/weddings/:weddingId/guests", async (req, res) => {
    try {
      const guests = await storage.getGuestsByWedding(Number(req.params.weddingId));
      res.json(guests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch guests" });
    }
  });

  app.post("/api/weddings/:weddingId/guests", async (req, res) => {
    try {
      const guestData = insertGuestSchema.parse({
        ...req.body,
        weddingId: Number(req.params.weddingId)
      });
      const guest = await storage.createGuest(guestData);
      res.json(guest);
    } catch (error) {
      res.status(400).json({ message: "Failed to create guest" });
    }
  });

  app.patch("/api/guests/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updateData = req.body;
      const guest = await storage.updateGuest(id, updateData);
      
      if (!guest) {
        return res.status(404).json({ message: "Guest not found" });
      }
      
      res.json(guest);
    } catch (error) {
      res.status(400).json({ message: "Failed to update guest" });
    }
  });

  app.delete("/api/guests/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const deleted = await storage.deleteGuest(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Guest not found" });
      }
      
      res.json({ message: "Guest deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete guest" });
    }
  });

  // Vendor routes
  app.get("/api/vendors", async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  app.get("/api/weddings/:weddingId/vendors", async (req, res) => {
    try {
      const vendors = await storage.getVendorsByWedding(Number(req.params.weddingId));
      res.json(vendors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch wedding vendors" });
    }
  });

  app.post("/api/vendors", async (req, res) => {
    try {
      const vendorData = insertVendorSchema.parse(req.body);
      const vendor = await storage.createVendor(vendorData);
      res.json(vendor);
    } catch (error) {
      res.status(400).json({ message: "Failed to create vendor" });
    }
  });

  app.patch("/api/vendors/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updateData = req.body;
      const vendor = await storage.updateVendor(id, updateData);
      
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      
      res.json(vendor);
    } catch (error) {
      res.status(400).json({ message: "Failed to update vendor" });
    }
  });

  // Task routes
  app.get("/api/weddings/:weddingId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasksByWedding(Number(req.params.weddingId));
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post("/api/weddings/:weddingId/tasks", async (req, res) => {
    try {
      const taskData = insertTaskSchema.parse({
        ...req.body,
        weddingId: Number(req.params.weddingId)
      });
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error) {
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updateData = req.body;
      const task = await storage.updateTask(id, updateData);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      res.json(task);
    } catch (error) {
      res.status(400).json({ message: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const deleted = await storage.deleteTask(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // File upload routes
  app.get("/api/weddings/:weddingId/files", async (req, res) => {
    try {
      const files = await storage.getFilesByWedding(Number(req.params.weddingId));
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  // Telegram integration endpoints
  app.post("/api/telegram/send", async (req, res) => {
    try {
      const { weddingId, messageType, customMessage } = req.body;
      const { telegramService } = await import("./telegram");
      
      const result = await telegramService.sendWeddingReminder(weddingId, messageType, customMessage);
      
      res.json({ 
        message: "Telegram messages sent",
        sent: result.sent,
        failed: result.failed,
        sentAt: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to send Telegram messages" });
    }
  });

  app.get("/api/telegram/templates", async (req, res) => {
    try {
      const { telegramService } = await import("./telegram");
      const templates = await telegramService.getMessageTemplates();
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  // Budget management endpoints
  app.get("/api/weddings/:weddingId/budget", async (req, res) => {
    try {
      // Mock budget data for now - in real implementation, query budgetItems table
      const budgetItems = [
        { id: 1, category: "venue", description: "Palace Resort Booking", estimatedCost: 500000, actualCost: 480000, paidAmount: 240000, status: "partial" },
        { id: 2, category: "catering", description: "Royal Caterers", estimatedCost: 300000, actualCost: 320000, paidAmount: 160000, status: "partial" },
        { id: 3, category: "decoration", description: "Floral Arrangements", estimatedCost: 150000, actualCost: null, paidAmount: 0, status: "pending" },
        { id: 4, category: "photography", description: "Moments Studio", estimatedCost: 80000, actualCost: 75000, paidAmount: 75000, status: "paid" }
      ];
      res.json(budgetItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch budget" });
    }
  });

  app.post("/api/weddings/:weddingId/budget", async (req, res) => {
    try {
      const budgetData = req.body;
      // In real implementation, save to budgetItems table
      console.log("Creating budget item:", budgetData);
      res.json({ id: Date.now(), ...budgetData, createdAt: new Date() });
    } catch (error) {
      res.status(400).json({ message: "Failed to create budget item" });
    }
  });

  // WhatsApp Reports API
  app.post("/api/whatsapp/weekly-report/:weddingId", async (req, res) => {
    try {
      const { weddingId } = req.params;
      const { phoneNumber } = req.body;
      
      const result = await whatsappReportService.sendWeeklyReport(
        parseInt(weddingId), 
        phoneNumber
      );
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to send weekly report" });
    }
  });

  app.get("/api/whatsapp/report-preview/:weddingId", async (req, res) => {
    try {
      const { weddingId } = req.params;
      const report = await whatsappReportService.generateWeeklyReport(parseInt(weddingId));
      res.json({ preview: report });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate report preview" });
    }
  });

  app.get("/api/analytics/task-status/:weddingId", async (req, res) => {
    try {
      const { weddingId } = req.params;
      const analytics = await whatsappReportService.generateTaskStatusReport(parseInt(weddingId));
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to get task analytics" });
    }
  });

  app.get("/api/analytics/upcoming-meetings/:weddingId", async (req, res) => {
    try {
      const { weddingId } = req.params;
      const meetings = await whatsappReportService.getUpcomingMeetings(parseInt(weddingId));
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ message: "Failed to get upcoming meetings" });
    }
  });

  // Telegram API
  app.post("/api/telegram/send", async (req, res) => {
    try {
      const { weddingId, messageType, customMessage } = req.body;
      const result = await telegramService.sendWeddingReminder(
        parseInt(weddingId),
        messageType,
        customMessage
      );
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to send Telegram messages" });
    }
  });

  app.get("/api/telegram/templates", async (req, res) => {
    try {
      const templates = await telegramService.getMessageTemplates();
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to get templates" });
    }
  });

  // Leads Pipeline API endpoints
  app.get("/api/leads", async (req, res) => {
    try {
      const { stage, assignedTo } = req.query;
      let leads;
      
      if (stage) {
        leads = await storage.getLeadsByStage(stage as string);
      } else if (assignedTo) {
        leads = await storage.getLeadsByAssignee(Number(assignedTo));
      } else {
        leads = await storage.getLeads();
      }
      
      res.json(leads);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  app.get("/api/leads/:id", async (req, res) => {
    try {
      const lead = await storage.getLead(Number(req.params.id));
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.json(lead);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch lead" });
    }
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const leadData = insertLeadsPipelineSchema.parse(req.body);
      const lead = await storage.createLead(leadData);
      res.json(lead);
    } catch (error) {
      res.status(400).json({ message: "Failed to create lead" });
    }
  });

  app.patch("/api/leads/:id", async (req, res) => {
    try {
      const leadData = req.body;
      const lead = await storage.updateLead(Number(req.params.id), leadData);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.json(lead);
    } catch (error) {
      res.status(400).json({ message: "Failed to update lead" });
    }
  });

  app.delete("/api/leads/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteLead(Number(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.json({ message: "Lead deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  // P&L Dashboard Analytics API
  app.get("/api/analytics/revenue-forecast", async (req, res) => {
    try {
      const leads = await storage.getLeads();
      const activeLeads = leads.filter(lead => lead.status === "active");
      
      const pipelineValue = activeLeads.reduce((total, lead) => {
        const weightedValue = (lead.budgetEstimate || 0) * (lead.probability || 0) / 100;
        return total + weightedValue;
      }, 0);

      const confirmedRevenue = leads
        .filter(lead => lead.status === "won")
        .reduce((total, lead) => total + (lead.budgetEstimate || 0), 0);

      const lostRevenue = leads
        .filter(lead => lead.status === "lost")
        .reduce((total, lead) => total + (lead.budgetEstimate || 0), 0);

      const stageDistribution = activeLeads.reduce((acc, lead) => {
        acc[lead.currentStage] = (acc[lead.currentStage] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      res.json({
        pipelineValue,
        confirmedRevenue,
        lostRevenue,
        totalLeads: leads.length,
        activeLeads: activeLeads.length,
        conversionRate: leads.length > 0 ? (leads.filter(l => l.status === "won").length / leads.length * 100) : 0,
        stageDistribution,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch revenue forecast" });
    }
  });

  app.get("/api/analytics/profit-loss", async (req, res) => {
    try {
      const { timeframe = "month" } = req.query;
      
      // Get revenue data from leads and weddings
      const leads = await storage.getLeads();
      const weddings = await storage.getWeddings();
      
      const confirmedRevenue = leads
        .filter(lead => lead.status === "won")
        .reduce((total, lead) => total + (lead.budgetEstimate || 0), 0);

      // Mock expense data - in real implementation, calculate from budget items
      const expenses = confirmedRevenue * 0.7; // Assume 70% expense ratio
      const netProfit = confirmedRevenue - expenses;
      const profitMargin = confirmedRevenue > 0 ? (netProfit / confirmedRevenue * 100) : 0;

      res.json({
        revenue: confirmedRevenue,
        expenses,
        netProfit,
        profitMargin,
        timeframe,
        eventCount: weddings.filter(w => w.status === "confirmed").length,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch P&L data" });
    }
  });

  // P&L Entries API endpoints
  app.get("/api/pnl-entries", async (req, res) => {
    try {
      const { leadId } = req.query;
      let entries;
      
      if (leadId) {
        entries = await storage.getPnlEntriesByLead(leadId as string);
      } else {
        entries = await storage.getPnlEntries();
      }
      
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch P&L entries" });
    }
  });

  app.get("/api/pnl-entries/:id", async (req, res) => {
    try {
      const entry = await storage.getPnlEntry(req.params.id);
      if (!entry) {
        return res.status(404).json({ message: "P&L entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch P&L entry" });
    }
  });

  app.post("/api/pnl-entries", async (req, res) => {
    try {
      const entryData = insertPnlEntrySchema.parse(req.body);
      const entry = await storage.createPnlEntry(entryData);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to create P&L entry" });
    }
  });

  app.patch("/api/pnl-entries/:id", async (req, res) => {
    try {
      const entryData = req.body;
      const entry = await storage.updatePnlEntry(req.params.id, entryData);
      if (!entry) {
        return res.status(404).json({ message: "P&L entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(400).json({ message: "Failed to update P&L entry" });
    }
  });

  app.delete("/api/pnl-entries/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePnlEntry(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "P&L entry not found" });
      }
      res.json({ message: "P&L entry deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete P&L entry" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}


