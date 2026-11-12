import {
  pgTable, text, serial, integer, boolean, timestamp, jsonb, uuid, unique, index,
} from "drizzle-orm/pg-core";

/**
 * Guest Experience module tables (migration 0006). See docs/GUEST_EXPERIENCE_SPEC.md.
 *
 * `wedding_id` / `guest_id` / `event_id` intentionally carry no database foreign
 * keys to the core pspl_* tables. Existence is enforced in the service layer so
 * the module can be tested in isolation, and a deleted guest's link stops
 * resolving immediately.
 */

// Personal magic link. Only the SHA-256 hash of the token is ever stored.
export const geGuestAccess = pgTable("pspl_ge_guest_access", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  guestId: integer("guest_id").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  revokedAt: timestamp("revoked_at"),
  lastSeenAt: timestamp("last_seen_at"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_ge_access_guest").on(t.weddingId, t.guestId)]);

// Guest-facing detail the core events table has no columns for.
export const geEventDetails = pgTable("pspl_ge_event_details", {
  eventId: integer("event_id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  venue: text("venue"),
  dressCode: text("dress_code"),
  description: text("description"),
  mapUrl: text("map_url"),
});

export const geTravel = pgTable("pspl_ge_travel", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  guestId: integer("guest_id").notNull(),
  direction: text("direction").notNull(), // arrival | departure
  mode: text("mode").notNull().default("flight"), // flight | train | road
  carrierNumber: text("carrier_number"),
  scheduledAt: timestamp("scheduled_at"),
  travellers: integer("travellers").notNull().default(1),
  needsTransfer: boolean("needs_transfer").notNull().default(false),
  status: text("status").notNull().default("submitted"), // submitted | verified | arrived | departed
  vehicle: text("vehicle"),
  driverName: text("driver_name"),
  driverPhone: text("driver_phone"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  unique("uq_ge_travel_guest_direction").on(t.guestId, t.direction),
  index("idx_ge_travel_wedding").on(t.weddingId),
]);

export const geAnnouncements = pgTable("pspl_ge_announcements", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  audience: text("audience").notNull().default("all"), // all | side:<familySide> | event:<eventId>
  pinned: boolean("pinned").notNull().default(false),
  status: text("status").notNull().default("draft"), // draft | published
  publishedAt: timestamp("published_at"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_ge_announcements_wedding").on(t.weddingId, t.status)]);

export const geAnnouncementReads = pgTable("pspl_ge_announcement_reads", {
  id: serial("id").primaryKey(),
  announcementId: integer("announcement_id").notNull().references(() => geAnnouncements.id, { onDelete: "cascade" }),
  guestId: integer("guest_id").notNull(),
  readAt: timestamp("read_at").defaultNow().notNull(),
}, (t) => [unique("uq_ge_read").on(t.announcementId, t.guestId)]);

// Community feed. Replies point at a parent post.
export const gePosts = pgTable("pspl_ge_posts", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  guestId: integer("guest_id").notNull(),
  parentId: integer("parent_id"),
  body: text("body").notNull(),
  status: text("status").notNull().default("visible"), // visible | hidden
  reportCount: integer("report_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_ge_posts_wedding").on(t.weddingId, t.status)]);

export const gePhotos = pgTable("pspl_ge_photos", {
  id: uuid("id").primaryKey().defaultRandom(),
  weddingId: integer("wedding_id").notNull(),
  guestId: integer("guest_id").notNull(),
  eventId: integer("event_id"),
  storageKey: text("storage_key").notNull(),
  mime: text("mime").notNull(),
  bytes: integer("bytes").notNull(),
  filter: text("filter").notNull().default("none"),
  caption: text("caption"),
  shareWithGuests: boolean("share_with_guests").notNull().default(false), // uploader consent
  status: text("status").notNull().default("pending"), // pending | approved | rejected | hidden
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_ge_photos_wedding").on(t.weddingId, t.status)]);

// Questions (with correct answers) are stored here and never sent to the client.
export const geGames = pgTable("pspl_ge_games", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  kind: text("kind").notNull(), // couple_quiz | bride_or_groom
  title: text("title").notNull(),
  questions: jsonb("questions").notNull().default([]),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const geGameAttempts = pgTable("pspl_ge_game_attempts", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  gameId: integer("game_id").notNull().references(() => geGames.id, { onDelete: "cascade" }),
  guestId: integer("guest_id").notNull(),
  score: integer("score").notNull(),
  maxScore: integer("max_score").notNull(),
  answers: jsonb("answers").notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [unique("uq_ge_attempt").on(t.gameId, t.guestId)]);

export const geRequests = pgTable("pspl_ge_requests", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  guestId: integer("guest_id").notNull(),
  category: text("category").notNull().default("other"), // transport | room | food | medical | other
  body: text("body").notNull(),
  status: text("status").notNull().default("open"), // open | in_progress | resolved
  assignee: text("assignee"),
  resolutionNote: text("resolution_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [index("idx_ge_requests_wedding").on(t.weddingId, t.status)]);

// Audit trail for the RSVP AI. A proposal changes nothing until a planner applies it.
export const geRsvpAnalyses = pgTable("pspl_ge_rsvp_analyses", {
  id: serial("id").primaryKey(),
  weddingId: integer("wedding_id").notNull(),
  guestId: integer("guest_id"),
  originalMessage: text("original_message").notNull(),
  analysis: jsonb("analysis").notNull(),
  engine: text("engine").notNull().default("fallback"), // claude | fallback
  status: text("status").notNull().default("proposed"), // proposed | applied | dismissed
  createdBy: text("created_by"),
  appliedBy: text("applied_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("idx_ge_rsvp_wedding").on(t.weddingId, t.status)]);

export type GeGuestAccess = typeof geGuestAccess.$inferSelect;
export type GeEventDetails = typeof geEventDetails.$inferSelect;
export type GeTravel = typeof geTravel.$inferSelect;
export type GeAnnouncement = typeof geAnnouncements.$inferSelect;
export type GePost = typeof gePosts.$inferSelect;
export type GePhoto = typeof gePhotos.$inferSelect;
export type GeGame = typeof geGames.$inferSelect;
export type GeGameAttempt = typeof geGameAttempts.$inferSelect;
export type GeRequest = typeof geRequests.$inferSelect;
export type GeRsvpAnalysis = typeof geRsvpAnalyses.$inferSelect;
