import type { Express } from "express";
import { insertConsultationLeadSchema } from "@shared/schema";
import { storage } from "../storage";
import { requireAuth, requirePermission } from "../middleware/auth";

export function registerConsultationRoutes(app: Express) {
  // Public lead capture — no auth required (form on landing page)
  app.post("/api/consultation/leads/capture", async (req, res) => {
    try {
      const payload = insertConsultationLeadSchema.parse({
        name: req.body.name,
        phone: req.body.phone,
        email: req.body.email,
        weddingDate: req.body.weddingDate || null,
        guestCount: req.body.guestCount ? Number(req.body.guestCount) : null,
        destination: req.body.destination || null,
        budget: req.body.budget || null,
        source: req.body.source || "landing_page",
        status: "new_lead",
      });
      const lead = await storage.createConsultationLead(payload);
      res.status(201).json({ success: true, id: lead.id });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  // Team — list all consultation leads
  app.get("/api/consultation/leads", requireAuth, requirePermission("leads:read"), async (_req, res) => {
    res.json(await storage.getConsultationLeads());
  });

  // Team — get single lead
  app.get("/api/consultation/leads/:id", requireAuth, requirePermission("leads:read"), async (req, res) => {
    const lead = await storage.getConsultationLead(req.params.id);
    if (!lead) return res.status(404).json({ message: "Not found" });
    res.json(lead);
  });

  // Team — create lead manually
  app.post("/api/consultation/leads", requireAuth, requirePermission("leads:write"), async (req, res) => {
    try {
      const lead = await storage.createConsultationLead(insertConsultationLeadSchema.parse(req.body));
      res.status(201).json(lead);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid data" });
    }
  });

  // Team — update lead (status, notes, payment, etc.)
  app.patch("/api/consultation/leads/:id", requireAuth, requirePermission("leads:write"), async (req, res) => {
    const updated = await storage.updateConsultationLead(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  });

  // Team — delete lead
  app.delete("/api/consultation/leads/:id", requireAuth, requirePermission("leads:write"), async (req, res) => {
    const deleted = await storage.deleteConsultationLead(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });
    res.status(204).send();
  });
}
