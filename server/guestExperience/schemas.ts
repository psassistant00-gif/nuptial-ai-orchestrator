import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

export const rsvpInput = z.object({
  status: z.enum(["confirmed", "declined"]),
  familySize: z.number().int().min(1).max(20).optional(),
  eventIds: z.array(z.number().int()).max(30).optional(),
  dietaryPreferences: text(300).optional(),
  roomRequired: z.boolean().optional(),
});

export const travelInput = z.object({
  mode: z.enum(["flight", "train", "road"]),
  carrierNumber: text(30).optional(),
  scheduledAt: text(40),
  travellers: z.number().int().min(1).max(20),
  needsTransfer: z.boolean(),
  notes: text(300).optional(),
});

export const postInput = z.object({
  body: text(500).min(1),
  parentId: z.number().int().optional(),
});

export const photoInput = z.object({
  image: z.string().min(20),
  filter: z.enum(["none", "film", "warm", "mono"]).default("none"),
  caption: text(140).optional(),
  eventId: z.number().int().optional(),
  shareWithGuests: z.boolean().default(false),
});

export const submitGameInput = z.object({
  answers: z.array(z.object({ questionId: z.string().max(40), optionIndex: z.number().int() })).max(30),
});

export const requestInput = z.object({
  category: z.enum(["transport", "room", "food", "medical", "other"]).default("other"),
  body: text(500).min(3),
});

export const conciergeInput = z.object({ question: text(300).min(2) });

// ── Planner ────────────────────────────────────────────────────────────────────

export const audienceSchema = z.string().regex(/^(all|side:(bride|groom|common)|event:\d+)$/, "Audience must be all, side:<bride|groom|common> or event:<id>");

export const announcementInput = z.object({
  title: text(120).min(2),
  body: text(1000).min(2),
  audience: audienceSchema.default("all"),
  pinned: z.boolean().default(false),
  publish: z.boolean().default(false),
});

export const travelOpsInput = z.object({
  status: z.enum(["submitted", "verified", "arrived", "departed"]).optional(),
  vehicle: text(80).nullable().optional(),
  driverName: text(80).nullable().optional(),
  driverPhone: text(30).nullable().optional(),
  notes: text(300).nullable().optional(),
});

export const requestOpsInput = z.object({
  status: z.enum(["open", "in_progress", "resolved"]).optional(),
  assignee: text(80).nullable().optional(),
  resolutionNote: text(300).nullable().optional(),
});

export const rsvpAnalyzeInput = z.object({
  message: text(4000).min(3),
  guestId: z.number().int().optional(),
});

export const eventDetailsInput = z.object({
  venue: text(120).nullable().optional(),
  dressCode: text(80).nullable().optional(),
  description: text(300).nullable().optional(),
  mapUrl: z.string().trim().max(300).refine((v) => v === "" || /^https?:\/\//i.test(v), "Map link must start with http(s)://").nullable().optional(),
});

export const statusInput = z.object({ status: z.enum(["pending", "approved", "rejected", "hidden"]) });
export const postStatusInput = z.object({ status: z.enum(["visible", "hidden"]) });
