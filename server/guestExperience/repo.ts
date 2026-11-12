import { and, asc, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import {
  geGuestAccess, geEventDetails, geTravel, geAnnouncements, geAnnouncementReads,
  gePosts, gePhotos, geGames, geGameAttempts, geRequests, geRsvpAnalyses,
  type GeGuestAccess, type GeEventDetails, type GeTravel, type GeAnnouncement,
  type GePost, type GePhoto, type GeGame, type GeGameAttempt, type GeRequest,
  type GeRsvpAnalysis,
} from "@shared/guestExperienceSchema";
import type { GeDb } from "./db";

export type PhotoStatus = "pending" | "approved" | "rejected" | "hidden";
export type TravelDirection = "arrival" | "departure";

/** Posts at or above this many reports are hidden automatically pending review. */
export const AUTO_HIDE_REPORTS = 3;

export function createRepo(db: GeDb) {
  const first = <T>(rows: T[]): T | undefined => rows[0];

  return {
    // ── Access links ────────────────────────────────────────────────────────────
    async issueAccess(input: { weddingId: number; guestId: number; tokenHash: string; expiresAt: Date; createdBy?: string }): Promise<GeGuestAccess> {
      // One live link per guest: issuing a new one revokes the old.
      await db.update(geGuestAccess).set({ revokedAt: new Date() })
        .where(and(eq(geGuestAccess.guestId, input.guestId), isNull(geGuestAccess.revokedAt)));
      const rows = await db.insert(geGuestAccess).values({
        weddingId: input.weddingId, guestId: input.guestId, tokenHash: input.tokenHash,
        expiresAt: input.expiresAt, createdBy: input.createdBy ?? null,
      }).returning();
      return rows[0];
    },
    async findAccessByHash(tokenHash: string): Promise<GeGuestAccess | undefined> {
      return first(await db.select().from(geGuestAccess).where(eq(geGuestAccess.tokenHash, tokenHash)).limit(1));
    },
    async touchAccess(id: number) {
      await db.update(geGuestAccess).set({ lastSeenAt: new Date() }).where(eq(geGuestAccess.id, id));
    },
    async revokeAccessForGuest(weddingId: number, guestId: number) {
      await db.update(geGuestAccess).set({ revokedAt: new Date() })
        .where(and(eq(geGuestAccess.weddingId, weddingId), eq(geGuestAccess.guestId, guestId), isNull(geGuestAccess.revokedAt)));
    },
    async accessSummary(weddingId: number): Promise<Map<number, { lastSeenAt: Date | null; expiresAt: Date }>> {
      const rows: GeGuestAccess[] = await db.select().from(geGuestAccess)
        .where(and(eq(geGuestAccess.weddingId, weddingId), isNull(geGuestAccess.revokedAt)));
      const now = Date.now();
      const out = new Map<number, { lastSeenAt: Date | null; expiresAt: Date }>();
      for (const r of rows) if (r.expiresAt.getTime() > now) out.set(r.guestId, { lastSeenAt: r.lastSeenAt, expiresAt: r.expiresAt });
      return out;
    },

    // ── Event details ───────────────────────────────────────────────────────────
    async upsertEventDetails(d: GeEventDetails) {
      await db.insert(geEventDetails).values(d).onConflictDoUpdate({
        target: geEventDetails.eventId,
        set: { venue: d.venue, dressCode: d.dressCode, description: d.description, mapUrl: d.mapUrl },
      });
    },
    async listEventDetails(weddingId: number): Promise<GeEventDetails[]> {
      return db.select().from(geEventDetails).where(eq(geEventDetails.weddingId, weddingId));
    },

    // ── Travel ──────────────────────────────────────────────────────────────────
    async upsertTravel(input: {
      weddingId: number; guestId: number; direction: TravelDirection; mode: string;
      carrierNumber: string | null; scheduledAt: Date | null; travellers: number;
      needsTransfer: boolean; notes: string | null;
    }): Promise<GeTravel> {
      const now = new Date();
      const rows = await db.insert(geTravel).values({ ...input, status: "submitted" }).onConflictDoUpdate({
        target: [geTravel.guestId, geTravel.direction],
        // Guest edits reset to 'submitted' so the planner re-verifies; ops fields are kept.
        set: {
          mode: input.mode, carrierNumber: input.carrierNumber, scheduledAt: input.scheduledAt,
          travellers: input.travellers, needsTransfer: input.needsTransfer, notes: input.notes,
          status: "submitted", updatedAt: now,
        },
      }).returning();
      return rows[0];
    },
    async travelForGuest(guestId: number): Promise<GeTravel[]> {
      return db.select().from(geTravel).where(eq(geTravel.guestId, guestId));
    },
    async travelForWedding(weddingId: number): Promise<GeTravel[]> {
      return db.select().from(geTravel).where(eq(geTravel.weddingId, weddingId)).orderBy(asc(geTravel.scheduledAt));
    },
    async getTravel(id: number): Promise<GeTravel | undefined> {
      return first(await db.select().from(geTravel).where(eq(geTravel.id, id)).limit(1));
    },
    async updateTravelOps(id: number, patch: Partial<Pick<GeTravel, "status" | "vehicle" | "driverName" | "driverPhone" | "notes">>): Promise<GeTravel | undefined> {
      return first(await db.update(geTravel).set({ ...patch, updatedAt: new Date() }).where(eq(geTravel.id, id)).returning());
    },

    // ── Announcements ───────────────────────────────────────────────────────────
    async createAnnouncement(input: { weddingId: number; title: string; body: string; audience: string; pinned: boolean; createdBy?: string }): Promise<GeAnnouncement> {
      const rows = await db.insert(geAnnouncements).values({ ...input, createdBy: input.createdBy ?? null }).returning();
      return rows[0];
    },
    async getAnnouncement(id: number): Promise<GeAnnouncement | undefined> {
      return first(await db.select().from(geAnnouncements).where(eq(geAnnouncements.id, id)).limit(1));
    },
    async publishAnnouncement(id: number): Promise<GeAnnouncement | undefined> {
      return first(await db.update(geAnnouncements).set({ status: "published", publishedAt: new Date() }).where(eq(geAnnouncements.id, id)).returning());
    },
    async listAnnouncements(weddingId: number, publishedOnly: boolean): Promise<GeAnnouncement[]> {
      const where = publishedOnly
        ? and(eq(geAnnouncements.weddingId, weddingId), eq(geAnnouncements.status, "published"))
        : eq(geAnnouncements.weddingId, weddingId);
      return db.select().from(geAnnouncements).where(where)
        .orderBy(desc(geAnnouncements.pinned), desc(geAnnouncements.publishedAt), desc(geAnnouncements.createdAt));
    },
    async markRead(announcementId: number, guestId: number) {
      await db.insert(geAnnouncementReads).values({ announcementId, guestId }).onConflictDoNothing();
    },
    async readIdsForGuest(guestId: number): Promise<Set<number>> {
      const rows = await db.select({ id: geAnnouncementReads.announcementId }).from(geAnnouncementReads).where(eq(geAnnouncementReads.guestId, guestId));
      return new Set(rows.map((r: { id: number }) => r.id));
    },
    async readCounts(weddingId: number): Promise<Map<number, number>> {
      const rows = await db.select({ id: geAnnouncementReads.announcementId, n: sql<number>`count(*)::int` })
        .from(geAnnouncementReads)
        .innerJoin(geAnnouncements, eq(geAnnouncements.id, geAnnouncementReads.announcementId))
        .where(eq(geAnnouncements.weddingId, weddingId))
        .groupBy(geAnnouncementReads.announcementId);
      return new Map(rows.map((r: { id: number; n: number }) => [r.id, r.n]));
    },

    // ── Community ───────────────────────────────────────────────────────────────
    async createPost(input: { weddingId: number; guestId: number; body: string; parentId?: number | null }): Promise<GePost> {
      const rows = await db.insert(gePosts).values({ ...input, parentId: input.parentId ?? null }).returning();
      return rows[0];
    },
    async getPost(id: number): Promise<GePost | undefined> {
      return first(await db.select().from(gePosts).where(eq(gePosts.id, id)).limit(1));
    },
    async listVisiblePosts(weddingId: number, limit = 100): Promise<GePost[]> {
      return db.select().from(gePosts).where(and(eq(gePosts.weddingId, weddingId), eq(gePosts.status, "visible")))
        .orderBy(desc(gePosts.createdAt)).limit(limit);
    },
    async listPostsForModeration(weddingId: number): Promise<GePost[]> {
      return db.select().from(gePosts)
        .where(and(eq(gePosts.weddingId, weddingId), or(eq(gePosts.status, "hidden"), sql`${gePosts.reportCount} > 0`)))
        .orderBy(desc(gePosts.reportCount), desc(gePosts.createdAt));
    },
    async reportPost(id: number): Promise<GePost | undefined> {
      return first(await db.update(gePosts).set({
        reportCount: sql`${gePosts.reportCount} + 1`,
        status: sql`case when ${gePosts.reportCount} + 1 >= ${AUTO_HIDE_REPORTS} then 'hidden' else ${gePosts.status} end`,
      }).where(eq(gePosts.id, id)).returning());
    },
    async setPostStatus(id: number, status: "visible" | "hidden"): Promise<GePost | undefined> {
      // Restoring a post also clears its reports, otherwise it would hide again on the next report.
      const patch = status === "visible" ? { status, reportCount: 0 } : { status };
      return first(await db.update(gePosts).set(patch).where(eq(gePosts.id, id)).returning());
    },

    // ── Photos ──────────────────────────────────────────────────────────────────
    async createPhoto(input: { weddingId: number; guestId: number; eventId?: number | null; storageKey: string; mime: string; bytes: number; filter: string; caption?: string | null; shareWithGuests: boolean }): Promise<GePhoto> {
      const rows = await db.insert(gePhotos).values({ ...input, eventId: input.eventId ?? null, caption: input.caption ?? null }).returning();
      return rows[0];
    },
    async getPhoto(id: string): Promise<GePhoto | undefined> {
      return first(await db.select().from(gePhotos).where(eq(gePhotos.id, id)).limit(1));
    },
    /** A guest sees approved+shared photos, plus every photo they took themselves. */
    async photosVisibleToGuest(weddingId: number, guestId: number): Promise<GePhoto[]> {
      return db.select().from(gePhotos).where(and(
        eq(gePhotos.weddingId, weddingId),
        or(
          and(eq(gePhotos.status, "approved"), eq(gePhotos.shareWithGuests, true)),
          eq(gePhotos.guestId, guestId),
        ),
      )).orderBy(desc(gePhotos.createdAt));
    },
    async photosByStatus(weddingId: number, status: PhotoStatus): Promise<GePhoto[]> {
      return db.select().from(gePhotos).where(and(eq(gePhotos.weddingId, weddingId), eq(gePhotos.status, status))).orderBy(desc(gePhotos.createdAt));
    },
    async setPhotoStatus(id: string, status: PhotoStatus): Promise<GePhoto | undefined> {
      return first(await db.update(gePhotos).set({ status, reviewedAt: new Date() }).where(eq(gePhotos.id, id)).returning());
    },
    async photoCounts(weddingId: number): Promise<Record<PhotoStatus, number>> {
      const rows = await db.select({ status: gePhotos.status, n: sql<number>`count(*)::int` }).from(gePhotos)
        .where(eq(gePhotos.weddingId, weddingId)).groupBy(gePhotos.status);
      const out: Record<PhotoStatus, number> = { pending: 0, approved: 0, rejected: 0, hidden: 0 };
      for (const r of rows as { status: PhotoStatus; n: number }[]) out[r.status] = r.n;
      return out;
    },

    // ── Games ───────────────────────────────────────────────────────────────────
    async createGame(input: { weddingId: number; kind: string; title: string; questions: unknown[] }): Promise<GeGame> {
      const rows = await db.insert(geGames).values(input).returning();
      return rows[0];
    },
    async listGames(weddingId: number): Promise<GeGame[]> {
      return db.select().from(geGames).where(and(eq(geGames.weddingId, weddingId), eq(geGames.active, true))).orderBy(asc(geGames.id));
    },
    async getGame(id: number): Promise<GeGame | undefined> {
      return first(await db.select().from(geGames).where(eq(geGames.id, id)).limit(1));
    },
    /** Returns undefined when the guest already played (one attempt per game keeps the board fair). */
    async recordAttempt(input: { weddingId: number; gameId: number; guestId: number; score: number; maxScore: number; answers: unknown[] }): Promise<GeGameAttempt | undefined> {
      const rows = await db.insert(geGameAttempts).values(input).onConflictDoNothing().returning();
      return rows[0];
    },
    async attemptsForGuest(guestId: number): Promise<GeGameAttempt[]> {
      return db.select().from(geGameAttempts).where(eq(geGameAttempts.guestId, guestId));
    },
    async leaderboard(weddingId: number, limit = 10): Promise<{ guestId: number; score: number; maxScore: number }[]> {
      const rows = await db.select({
        guestId: geGameAttempts.guestId,
        score: sql<number>`sum(${geGameAttempts.score})::int`,
        maxScore: sql<number>`sum(${geGameAttempts.maxScore})::int`,
      }).from(geGameAttempts).where(eq(geGameAttempts.weddingId, weddingId))
        .groupBy(geGameAttempts.guestId)
        .orderBy(desc(sql`sum(${geGameAttempts.score})`), asc(geGameAttempts.guestId)).limit(limit);
      return rows;
    },
    async participationCount(weddingId: number): Promise<number> {
      const rows = await db.select({ n: sql<number>`count(distinct ${geGameAttempts.guestId})::int` }).from(geGameAttempts).where(eq(geGameAttempts.weddingId, weddingId));
      return rows[0]?.n ?? 0;
    },

    // ── Guest requests (tickets) ────────────────────────────────────────────────
    async createRequest(input: { weddingId: number; guestId: number; category: string; body: string }): Promise<GeRequest> {
      const rows = await db.insert(geRequests).values(input).returning();
      return rows[0];
    },
    async requestsForGuest(guestId: number): Promise<GeRequest[]> {
      return db.select().from(geRequests).where(eq(geRequests.guestId, guestId)).orderBy(desc(geRequests.createdAt));
    },
    async listRequests(weddingId: number): Promise<GeRequest[]> {
      return db.select().from(geRequests).where(eq(geRequests.weddingId, weddingId)).orderBy(desc(geRequests.createdAt));
    },
    async getRequest(id: number): Promise<GeRequest | undefined> {
      return first(await db.select().from(geRequests).where(eq(geRequests.id, id)).limit(1));
    },
    async updateRequest(id: number, patch: Partial<Pick<GeRequest, "status" | "assignee" | "resolutionNote">>): Promise<GeRequest | undefined> {
      return first(await db.update(geRequests).set({ ...patch, updatedAt: new Date() }).where(eq(geRequests.id, id)).returning());
    },

    // ── RSVP analyses ───────────────────────────────────────────────────────────
    async createAnalysis(input: { weddingId: number; guestId: number | null; originalMessage: string; analysis: unknown; engine: string; createdBy?: string }): Promise<GeRsvpAnalysis> {
      const rows = await db.insert(geRsvpAnalyses).values({ ...input, createdBy: input.createdBy ?? null }).returning();
      return rows[0];
    },
    async getAnalysis(id: number): Promise<GeRsvpAnalysis | undefined> {
      return first(await db.select().from(geRsvpAnalyses).where(eq(geRsvpAnalyses.id, id)).limit(1));
    },
    async listAnalyses(weddingId: number): Promise<GeRsvpAnalysis[]> {
      return db.select().from(geRsvpAnalyses).where(eq(geRsvpAnalyses.weddingId, weddingId)).orderBy(desc(geRsvpAnalyses.createdAt)).limit(50);
    },
    async setAnalysisStatus(id: number, status: "applied" | "dismissed", by?: string, guestId?: number): Promise<GeRsvpAnalysis | undefined> {
      // Record which guest it was applied to so the audit trail links message → guest.
      const patch = guestId !== undefined ? { status, appliedBy: by ?? null, guestId } : { status, appliedBy: by ?? null };
      return first(await db.update(geRsvpAnalyses).set(patch).where(eq(geRsvpAnalyses.id, id)).returning());
    },

    // ── Misc helpers used by services ───────────────────────────────────────────
    async guestsWithTravel(weddingId: number): Promise<Set<number>> {
      const rows = await db.select({ guestId: geTravel.guestId }).from(geTravel).where(eq(geTravel.weddingId, weddingId));
      return new Set(rows.map((r: { guestId: number }) => r.guestId));
    },
    async travelForGuests(guestIds: number[]): Promise<GeTravel[]> {
      if (guestIds.length === 0) return [];
      return db.select().from(geTravel).where(inArray(geTravel.guestId, guestIds));
    },
  };
}

export type GeRepo = ReturnType<typeof createRepo>;
