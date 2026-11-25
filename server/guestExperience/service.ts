import type { Event, Guest, InsertGuest, Wedding } from "@shared/schema";
import type { GePhoto, GeTravel } from "@shared/guestExperienceSchema";
import type { z } from "zod";
import type { IStorage } from "../storage";
import type { GeRepo, PhotoStatus, TravelDirection } from "./repo";
import { generateGuestToken, hashToken, signPhotoUrl } from "./tokens";
import {
  analysisToGuestPatch, analysisToTravel, analyzeRsvpMessage, computeRsvpStage, draftReply,
  STAGE_LABELS, type RsvpAnalysis,
} from "./rsvpAnalyzer";
import { answerQuestion, eventDate, type ConciergeEvent } from "./concierge";
import { displayName, normalizeQuestions, publicQuestions, scoreAnswers } from "./games";
import { decodeUploadedImage, getPhotoStorage, newPhotoKey, type PhotoStorage } from "./photoStorage";
import type * as S from "./schemas";

export class GeError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface GuestCtx {
  accessId: number;
  guest: Guest;
  wedding: Wedding;
}

const DAY = 24 * 60 * 60 * 1000;

// ── Pure helpers (exported for tests) ──────────────────────────────────────────

/** Wall-clock "YYYY-MM-DDTHH:mm" stored as UTC fields so nothing shifts with server timezone. */
export function parseWallClock(s: string): Date | null {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d, h, mi));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d || h > 23 || mi > 59) return null;
  return dt;
}

export const toWallClock = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 16) : null);

/** Assumes a bare 10-digit number is Indian (+91). Returns null if it cannot be a WhatsApp number. */
export function waNumber(phone?: string | null): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

export function audienceMatches(audience: string, guest: Pick<Guest, "familySide">, attending: Set<number>): boolean {
  if (audience === "all") return true;
  if (audience.startsWith("side:")) return (guest.familySide ?? "common") === audience.slice(5);
  if (audience.startsWith("event:")) return attending.has(Number(audience.slice(6)));
  return false;
}

export function defaultLinkExpiry(wedding: Pick<Wedding, "endDate">, now = new Date()): Date {
  const end = new Date(`${wedding.endDate}T00:00:00Z`).getTime() + 10 * DAY;
  return new Date(Math.max(end, now.getTime() + 3 * DAY));
}

function nameTokens(s: string) {
  return s.toLowerCase().split(/[^a-z]+/).filter((t) => t.length > 1);
}

export function matchGuestsByName(name: string | null, guests: Guest[]): Guest[] {
  if (!name) return [];
  const want = new Set(nameTokens(name));
  if (!want.size) return [];
  return guests
    .map((g) => ({ g, hits: nameTokens(g.name).filter((t) => want.has(t)).length }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.g.name.localeCompare(b.g.name))
    .slice(0, 5)
    .map((x) => x.g);
}

// ── Service ────────────────────────────────────────────────────────────────────

export function createService(repo: GeRepo, core: IStorage, photoStorage: () => PhotoStorage = getPhotoStorage) {
  async function logActivity(a: { actor?: string | null; action: string; entityType: string; entityId: string | number; weddingId: number; before?: unknown; after?: unknown; metadata?: Record<string, unknown> }) {
    try {
      await core.createActivityLog({
        actorUserId: a.actor && /^\d+$/.test(a.actor) ? Number(a.actor) : null,
        action: a.action,
        entityType: a.entityType,
        entityId: String(a.entityId),
        weddingId: a.weddingId,
        before: (a.before ?? null) as any,
        after: (a.after ?? null) as any,
        metadata: { source: "guest-experience", ...a.metadata },
      });
    } catch (err) {
      console.error("[guest-experience] activity log failed:", (err as Error).message);
    }
  }

  async function eventsWithDetails(weddingId: number): Promise<ConciergeEvent[]> {
    const [events, details] = await Promise.all([core.getEventsByWedding(weddingId), repo.listEventDetails(weddingId)]);
    const byId = new Map(details.map((d) => [d.eventId, d]));
    return events.map((e) => ({ ...e, details: byId.get(e.id) })).sort((a, b) => a.day - b.day || a.startTime.localeCompare(b.startTime));
  }

  async function attendingIds(guestId: number, events: Pick<Event, "id">[]): Promise<Set<number>> {
    const out = new Set<number>();
    for (const e of events) {
      const rows = await core.getAttendanceByEvent(e.id);
      if (rows.some((r) => r.guestId === guestId && r.attending)) out.add(e.id);
    }
    return out;
  }

  async function requireGuest(weddingId: number, guestId: number): Promise<Guest> {
    const guest = await core.getGuest(guestId);
    if (!guest || guest.weddingId !== weddingId) throw new GeError(404, "Guest not found in this wedding");
    return guest;
  }

  async function requireWedding(weddingId: number): Promise<Wedding> {
    const w = await core.getWedding(weddingId);
    if (!w) throw new GeError(404, "Wedding not found");
    return w;
  }

  const guestNames = async (weddingId: number) =>
    new Map((await core.getGuestsByWedding(weddingId)).map((g) => [g.id, g.name]));

  const travelView = (t: GeTravel) => ({
    id: t.id, direction: t.direction, mode: t.mode, carrierNumber: t.carrierNumber,
    scheduledAt: toWallClock(t.scheduledAt), travellers: t.travellers, needsTransfer: t.needsTransfer,
    status: t.status, vehicle: t.vehicle, driverName: t.driverName, driverPhone: t.driverPhone, notes: t.notes,
  });

  const photoView = (p: GePhoto, viewerGuestId: number | null) => {
    const mine = viewerGuestId !== null && p.guestId === viewerGuestId;
    const downloadable = (p.status === "approved" && p.shareWithGuests) || mine;
    return {
      id: p.id, status: p.status, mine, caption: p.caption, filter: p.filter, eventId: p.eventId,
      shareWithGuests: p.shareWithGuests, createdAt: p.createdAt,
      url: signPhotoUrl(p.id),
      downloadUrl: downloadable ? signPhotoUrl(p.id, { download: true }) : null,
    };
  };

  return {
    logActivity,
    eventsWithDetails,

    // ═══ Guest side ═══════════════════════════════════════════════════════════
    async bootstrap(ctx: GuestCtx) {
      const { guest, wedding } = ctx;
      const [events, travel, announcements, reads, requests] = await Promise.all([
        eventsWithDetails(wedding.id),
        repo.travelForGuest(guest.id),
        repo.listAnnouncements(wedding.id, true),
        repo.readIdsForGuest(guest.id),
        repo.requestsForGuest(guest.id),
      ]);
      const attending = await attendingIds(guest.id, events);
      const visible = announcements.filter((a) => audienceMatches(a.audience, guest, attending));
      const stage = computeRsvpStage(guest, travel);
      return {
        wedding: {
          id: wedding.id, title: wedding.title, brideName: wedding.brideName, groomName: wedding.groomName,
          startDate: wedding.startDate, endDate: wedding.endDate, venue: wedding.venue,
        },
        guest: {
          id: guest.id, name: guest.name, rsvpStatus: guest.rsvpStatus, familySize: guest.familySize ?? 1,
          dietaryPreferences: guest.dietaryPreferences, roomRequired: !!guest.roomRequired,
          roomAllocated: guest.roomAllocated, arrivalStatus: guest.arrivalStatus,
        },
        events: events.map((e) => ({
          id: e.id, name: e.name, day: e.day, date: eventDate(wedding, e).toISOString().slice(0, 10),
          startTime: e.startTime, endTime: e.endTime,
          venue: e.details?.venue ?? null, dressCode: e.details?.dressCode ?? null,
          description: e.details?.description ?? null, mapUrl: e.details?.mapUrl ?? null,
          attending: attending.has(e.id),
        })),
        travel: travel.map(travelView),
        stage, stageLabel: STAGE_LABELS[stage],
        unreadAnnouncements: visible.filter((a) => !reads.has(a.id)).length,
        openRequests: requests.filter((r) => r.status !== "resolved").length,
      };
    },

    async submitRsvp(ctx: GuestCtx, input: z.infer<typeof S.rsvpInput>) {
      const { guest, wedding } = ctx;
      // Replies close once the wedding is over; the planner can still correct records from the staff side.
      if (new Date(`${wedding.endDate}T23:59:59Z`).getTime() < Date.now()) {
        throw new GeError(409, "This wedding has already taken place, so replies are closed. Please contact the wedding team.");
      }
      const events = await core.getEventsByWedding(wedding.id);
      const valid = new Set(events.map((e) => e.id));
      if ((input.eventIds ?? []).some((id) => !valid.has(id))) throw new GeError(400, "One of those events is not part of this wedding");
      const chosen = new Set(input.status === "declined" ? [] : input.eventIds ?? events.map((e) => e.id));

      const patch: Partial<InsertGuest> = { rsvpStatus: input.status };
      if (input.status === "confirmed") {
        patch.familySize = input.familySize ?? guest.familySize ?? 1;
        if (input.roomRequired !== undefined) patch.roomRequired = input.roomRequired;
      }
      if (input.dietaryPreferences !== undefined) patch.dietaryPreferences = input.dietaryPreferences || null;
      const updated = await core.updateGuest(guest.id, patch);
      if (!updated) throw new GeError(404, "Guest not found");

      for (const e of events) {
        const rows = await core.getAttendanceByEvent(e.id);
        const existing = rows.find((r) => r.guestId === guest.id);
        const attending = chosen.has(e.id);
        if (existing) {
          if (existing.attending !== attending) await core.updateGuestEvent(existing.id, { attending });
        } else {
          await core.createGuestEvent({ guestId: guest.id, eventId: e.id, attending });
        }
      }
      await logActivity({
        action: "ge.rsvp.submitted", entityType: "guest", entityId: guest.id, weddingId: wedding.id,
        before: { rsvpStatus: guest.rsvpStatus, familySize: guest.familySize, dietaryPreferences: guest.dietaryPreferences ?? null, roomRequired: !!guest.roomRequired },
        after: { rsvpStatus: updated.rsvpStatus, familySize: updated.familySize, dietaryPreferences: updated.dietaryPreferences ?? null, roomRequired: !!updated.roomRequired },
        metadata: { via: "guest_link", eventIds: Array.from(chosen) },
      });
      return this.bootstrap({ ...ctx, guest: updated });
    },

    async submitTravel(ctx: GuestCtx, direction: TravelDirection, input: z.infer<typeof S.travelInput>) {
      const { guest, wedding } = ctx;
      const when = parseWallClock(input.scheduledAt);
      if (!when) throw new GeError(400, "Please enter a valid date and time");
      const anchor = new Date(`${wedding.startDate}T00:00:00Z`).getTime();
      if (Math.abs(when.getTime() - anchor) > 60 * DAY) throw new GeError(400, "That date looks wrong for this wedding. Please check it.");

      const row = await repo.upsertTravel({
        weddingId: wedding.id, guestId: guest.id, direction, mode: input.mode,
        carrierNumber: input.carrierNumber || null, scheduledAt: when, travellers: input.travellers,
        needsTransfer: input.needsTransfer, notes: input.notes || null,
      });
      const patch: Partial<InsertGuest> = direction === "arrival"
        ? { pickupRequired: input.needsTransfer, ...(!guest.arrivalStatus || guest.arrivalStatus === "unknown" ? { arrivalStatus: "expected" } : {}) }
        : { dropRequired: input.needsTransfer };
      await core.updateGuest(guest.id, patch);
      await logActivity({
        action: "ge.travel.submitted", entityType: "guest", entityId: guest.id, weddingId: wedding.id,
        after: { direction, mode: row.mode, carrierNumber: row.carrierNumber, scheduledAt: toWallClock(row.scheduledAt), needsTransfer: row.needsTransfer },
        metadata: { via: "guest_link" },
      });
      return travelView(row);
    },

    async guestAnnouncements(ctx: GuestCtx) {
      const [list, reads, events] = await Promise.all([
        repo.listAnnouncements(ctx.wedding.id, true), repo.readIdsForGuest(ctx.guest.id), core.getEventsByWedding(ctx.wedding.id),
      ]);
      const attending = await attendingIds(ctx.guest.id, events);
      return list
        .filter((a) => audienceMatches(a.audience, ctx.guest, attending))
        .map((a) => ({ id: a.id, title: a.title, body: a.body, pinned: a.pinned, publishedAt: a.publishedAt, read: reads.has(a.id) }));
    },

    async markAnnouncementRead(ctx: GuestCtx, id: number) {
      const a = await repo.getAnnouncement(id);
      if (!a || a.weddingId !== ctx.wedding.id || a.status !== "published") throw new GeError(404, "Announcement not found");
      const attending = await attendingIds(ctx.guest.id, await core.getEventsByWedding(ctx.wedding.id));
      if (!audienceMatches(a.audience, ctx.guest, attending)) throw new GeError(404, "Announcement not found");
      await repo.markRead(id, ctx.guest.id);
    },

    async guestPosts(ctx: GuestCtx) {
      const [posts, names] = await Promise.all([repo.listVisiblePosts(ctx.wedding.id), guestNames(ctx.wedding.id)]);
      return posts.map((p) => ({
        id: p.id, parentId: p.parentId, body: p.body, createdAt: p.createdAt,
        author: displayName(names.get(p.guestId) ?? "Guest"), mine: p.guestId === ctx.guest.id,
      }));
    },

    async createPost(ctx: GuestCtx, input: z.infer<typeof S.postInput>) {
      if (input.parentId !== undefined) {
        const parent = await repo.getPost(input.parentId);
        if (!parent || parent.weddingId !== ctx.wedding.id || parent.status !== "visible" || parent.parentId !== null) {
          throw new GeError(404, "That post is not available to reply to");
        }
      }
      const post = await repo.createPost({ weddingId: ctx.wedding.id, guestId: ctx.guest.id, body: input.body, parentId: input.parentId });
      return { id: post.id, parentId: post.parentId, body: post.body, createdAt: post.createdAt, author: displayName(ctx.guest.name), mine: true };
    },

    async reportPost(ctx: GuestCtx, id: number) {
      const post = await repo.getPost(id);
      if (!post || post.weddingId !== ctx.wedding.id) throw new GeError(404, "Post not found");
      await repo.reportPost(id);
    },

    async guestPhotos(ctx: GuestCtx) {
      const rows = await repo.photosVisibleToGuest(ctx.wedding.id, ctx.guest.id);
      return rows.map((p) => photoView(p, ctx.guest.id));
    },

    async uploadPhoto(ctx: GuestCtx, input: z.infer<typeof S.photoInput>) {
      const mineCount = (await repo.photosVisibleToGuest(ctx.wedding.id, ctx.guest.id)).filter((p) => p.guestId === ctx.guest.id).length;
      if (mineCount >= 60) throw new GeError(429, "You have reached the photo limit for this wedding");
      if (input.eventId !== undefined) {
        const ev = await core.getEvent(input.eventId);
        if (!ev || ev.weddingId !== ctx.wedding.id) throw new GeError(400, "That event is not part of this wedding");
      }
      const { data, mime } = decodeUploadedImage(input.image);
      const key = newPhotoKey(ctx.wedding.id, mime);
      await photoStorage().put(key, data, mime);
      const photo = await repo.createPhoto({
        weddingId: ctx.wedding.id, guestId: ctx.guest.id, eventId: input.eventId, storageKey: key,
        mime, bytes: data.length, filter: input.filter, caption: input.caption || null, shareWithGuests: input.shareWithGuests,
      });
      return photoView(photo, ctx.guest.id);
    },

    /** Signed-URL download. Only approved photos (or ones awaiting review) are ever served. */
    async photoFile(id: string): Promise<{ data: Buffer; mime: string; filename: string }> {
      const photo = await repo.getPhoto(id);
      if (!photo || (photo.status !== "approved" && photo.status !== "pending")) throw new GeError(404, "Photo not found");
      const data = await photoStorage().get(photo.storageKey);
      if (!data) throw new GeError(404, "Photo not found");
      const ext = photo.mime === "image/png" ? "png" : photo.mime === "image/webp" ? "webp" : "jpg";
      return { data, mime: photo.mime, filename: `wedding-memory-${photo.id.slice(0, 8)}.${ext}` };
    },

    async guestGames(ctx: GuestCtx) {
      const [games, attempts] = await Promise.all([repo.listGames(ctx.wedding.id), repo.attemptsForGuest(ctx.guest.id)]);
      const byGame = new Map(attempts.map((a) => [a.gameId, a]));
      return games.map((g) => {
        const a = byGame.get(g.id);
        return { id: g.id, kind: g.kind, title: g.title, questions: publicQuestions(g), played: !!a, result: a ? { score: a.score, maxScore: a.maxScore } : null };
      });
    },

    async submitGame(ctx: GuestCtx, gameId: number, answers: z.infer<typeof S.submitGameInput>["answers"]) {
      const game = await repo.getGame(gameId);
      if (!game || game.weddingId !== ctx.wedding.id || !game.active) throw new GeError(404, "Game not found");
      const result = scoreAnswers(game, answers);
      const saved = await repo.recordAttempt({
        weddingId: ctx.wedding.id, gameId, guestId: ctx.guest.id, score: result.score, maxScore: result.maxScore, answers: result.answers,
      });
      if (!saved) throw new GeError(409, "You have already played this game");
      return { score: result.score, maxScore: result.maxScore, review: result.review };
    },

    async leaderboard(ctx: GuestCtx) {
      const [rows, names] = await Promise.all([repo.leaderboard(ctx.wedding.id, 10), guestNames(ctx.wedding.id)]);
      return rows.map((r, i) => ({
        rank: i + 1, name: displayName(names.get(r.guestId) ?? "Guest"), score: r.score, maxScore: r.maxScore, you: r.guestId === ctx.guest.id,
      }));
    },

    async guestRequests(ctx: GuestCtx) {
      const rows = await repo.requestsForGuest(ctx.guest.id);
      return rows.map((r) => ({ id: r.id, category: r.category, body: r.body, status: r.status, resolutionNote: r.resolutionNote, createdAt: r.createdAt }));
    },

    async createRequest(ctx: GuestCtx, input: z.infer<typeof S.requestInput>) {
      const row = await repo.createRequest({ weddingId: ctx.wedding.id, guestId: ctx.guest.id, category: input.category, body: input.body });
      await logActivity({
        action: "ge.request.created", entityType: "guest_request", entityId: row.id, weddingId: ctx.wedding.id,
        after: { category: row.category }, metadata: { via: "guest_link", guestId: ctx.guest.id },
      });
      return { id: row.id, category: row.category, body: row.body, status: row.status, resolutionNote: row.resolutionNote, createdAt: row.createdAt };
    },

    async askConcierge(ctx: GuestCtx, question: string) {
      const [events, travel] = await Promise.all([eventsWithDetails(ctx.wedding.id), repo.travelForGuest(ctx.guest.id)]);
      return answerQuestion(question, { wedding: ctx.wedding, events, guest: ctx.guest, travel });
    },

    // ═══ Planner side ═════════════════════════════════════════════════════════
    async overview(weddingId: number) {
      const wedding = await requireWedding(weddingId);
      const [guests, travel, requests, photos, announcements, reads, links, participation, posts] = await Promise.all([
        core.getGuestsByWedding(weddingId), repo.travelForWedding(weddingId), repo.listRequests(weddingId),
        repo.photoCounts(weddingId), repo.listAnnouncements(weddingId, true), repo.readCounts(weddingId),
        repo.accessSummary(weddingId), repo.participationCount(weddingId), repo.listVisiblePosts(weddingId, 500),
      ]);
      const travelByGuest = new Map<number, GeTravel[]>();
      for (const t of travel) travelByGuest.set(t.guestId, [...(travelByGuest.get(t.guestId) ?? []), t]);

      const confirmed = guests.filter((g) => g.rsvpStatus === "confirmed");
      const funnel: Record<number, number> = { 1: 0, 2: 0, 3: 0, 5: 0, 6: 0, 7: 0 };
      for (const g of guests) {
        const s = computeRsvpStage(g, travelByGuest.get(g.id) ?? []);
        funnel[s] = (funnel[s] ?? 0) + 1;
      }
      const arrivals = travel.filter((t) => t.direction === "arrival");
      const arrived = arrivals.filter((t) => t.status === "arrived").length;
      const pickupsPending = arrivals.filter((t) => t.needsTransfer && !t.vehicle && t.status !== "arrived").length;
      const confirmedNoTravel = confirmed.filter((g) => !(travelByGuest.get(g.id) ?? []).some((t) => t.direction === "arrival")).length;
      const totalReads = Array.from(reads.values()).reduce((a, b) => a + b, 0);
      const openRequests = requests.filter((r) => r.status !== "resolved").length;
      const noLink = guests.filter((g) => !links.has(g.id)).length;
      const daysToWedding = Math.ceil((new Date(`${wedding.startDate}T00:00:00Z`).getTime() - Date.now()) / DAY);

      const alerts: { level: "warn" | "info"; text: string }[] = [];
      if (pickupsPending > 0) alerts.push({ level: "warn", text: `${pickupsPending} airport pickup${pickupsPending > 1 ? "s" : ""} still need a vehicle` });
      if (openRequests > 0) alerts.push({ level: "warn", text: `${openRequests} guest request${openRequests > 1 ? "s" : ""} open` });
      if (photos.pending > 0) alerts.push({ level: "info", text: `${photos.pending} photo${photos.pending > 1 ? "s" : ""} waiting for review` });
      if (confirmedNoTravel > 0 && daysToWedding <= 30) alerts.push({ level: "warn", text: `${confirmedNoTravel} confirmed guest${confirmedNoTravel > 1 ? "s" : ""} have not shared travel details` });
      if (noLink > 0) alerts.push({ level: "info", text: `${noLink} guest${noLink > 1 ? "s" : ""} do not have a personal link yet` });

      return {
        wedding: { id: wedding.id, title: wedding.title, startDate: wedding.startDate, endDate: wedding.endDate, daysToWedding },
        rsvp: {
          invited: guests.length, confirmed: confirmed.length,
          declined: guests.filter((g) => g.rsvpStatus === "declined").length,
          pending: guests.filter((g) => g.rsvpStatus !== "confirmed" && g.rsvpStatus !== "declined").length,
          confirmedHeadcount: confirmed.reduce((n, g) => n + (g.familySize ?? 1), 0),
          funnel: Object.entries(funnel).map(([stage, count]) => ({ stage: Number(stage), label: STAGE_LABELS[Number(stage)], count })),
        },
        travel: {
          arrivalsSubmitted: arrivals.length, arrived, awaitingArrival: arrivals.length - arrived, pickupsPending, confirmedNoTravel,
        },
        rooms: { required: guests.filter((g) => g.roomRequired).length, allocated: guests.filter((g) => g.roomAllocated).length },
        requests: { open: openRequests, total: requests.length },
        photos,
        announcements: {
          published: announcements.length,
          readRate: announcements.length && guests.length ? Math.round((totalReads / (announcements.length * guests.length)) * 100) : 0,
        },
        engagement: { linksActive: links.size, linksOpened: Array.from(links.values()).filter((l) => l.lastSeenAt).length, gamePlayers: participation, posts: posts.length },
        alerts,
      };
    },

    async guestRows(weddingId: number) {
      await requireWedding(weddingId);
      const [guests, travel, requests, links] = await Promise.all([
        core.getGuestsByWedding(weddingId), repo.travelForWedding(weddingId), repo.listRequests(weddingId), repo.accessSummary(weddingId),
      ]);
      return guests.map((g) => {
        const t = travel.filter((x) => x.guestId === g.id);
        const link = links.get(g.id);
        return {
          id: g.id, name: g.name, phone: g.phone, familySide: g.familySide, rsvpStatus: g.rsvpStatus, familySize: g.familySize,
          roomRequired: !!g.roomRequired, roomAllocated: g.roomAllocated, arrivalStatus: g.arrivalStatus,
          stage: computeRsvpStage(g, t), stageLabel: STAGE_LABELS[computeRsvpStage(g, t)],
          hasTravel: t.length > 0, openRequests: requests.filter((r) => r.guestId === g.id && r.status !== "resolved").length,
          link: link ? { active: true, lastSeenAt: link.lastSeenAt, expiresAt: link.expiresAt } : { active: false },
        };
      });
    },

    /** Change history for one guest: who changed their reply/details, when, and what it was before. */
    async guestHistory(weddingId: number, guestId: number) {
      await requireGuest(weddingId, guestId);
      const pick = (v: unknown) => {
        const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
        return { rsvpStatus: o.rsvpStatus ?? null, familySize: o.familySize ?? null, dietaryPreferences: o.dietaryPreferences ?? null, roomRequired: o.roomRequired ?? null };
      };
      const logs = await core.getActivityLogsByWedding(weddingId);
      return logs
        .filter((l) => l.entityType === "guest" && String(l.entityId) === String(guestId))
        .map((l) => ({
          id: l.id, at: l.createdAt, action: l.action,
          by: l.action.startsWith("ge.") ? "Guest" : l.action.startsWith("couple.") ? "Couple" : "Planner",
          before: pick(l.before), after: pick(l.after),
        }))
        .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
        .slice(0, 50);
    },

    async issueLink(weddingId: number, guestId: number, createdBy: string | undefined, baseUrl: string) {
      const wedding = await requireWedding(weddingId);
      const guest = await requireGuest(weddingId, guestId);
      const token = generateGuestToken();
      const expiresAt = defaultLinkExpiry(wedding);
      await repo.issueAccess({ weddingId, guestId, tokenHash: hashToken(token), expiresAt, createdBy });
      const url = `${baseUrl.replace(/\/$/, "")}/g/${token}`;
      const first = guest.name.split(" ")[0];
      const text = `Hi ${first}, ${wedding.brideName} & ${wedding.groomName} have a personal wedding companion for you: your itinerary, travel, photos and more. No app to download, just tap: ${url}`;
      const wa = waNumber(guest.phone);
      await logActivity({ actor: createdBy, action: "ge.link.issued", entityType: "guest", entityId: guestId, weddingId, metadata: { expiresAt: expiresAt.toISOString() } });
      return {
        guestId, name: guest.name, phone: guest.phone, url, expiresAt, whatsappText: text,
        waLink: wa ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : null,
      };
    },

    async issueBulk(weddingId: number, createdBy: string | undefined, baseUrl: string, onlyMissing: boolean) {
      await requireWedding(weddingId);
      const [guests, links] = await Promise.all([core.getGuestsByWedding(weddingId), repo.accessSummary(weddingId)]);
      const targets = guests.filter((g) => !onlyMissing || !links.has(g.id)).slice(0, 1000);
      const out = [];
      for (const g of targets) out.push(await this.issueLink(weddingId, g.id, createdBy, baseUrl));
      return out;
    },

    async revokeLink(weddingId: number, guestId: number, by?: string) {
      await requireGuest(weddingId, guestId);
      await repo.revokeAccessForGuest(weddingId, guestId);
      await logActivity({ actor: by, action: "ge.link.revoked", entityType: "guest", entityId: guestId, weddingId });
    },

    async travelBoard(weddingId: number) {
      await requireWedding(weddingId);
      const [rows, guests] = await Promise.all([repo.travelForWedding(weddingId), core.getGuestsByWedding(weddingId)]);
      const byId = new Map(guests.map((g) => [g.id, g]));
      return rows.map((t) => ({ ...travelView(t), guestId: t.guestId, guestName: byId.get(t.guestId)?.name ?? "Unknown", phone: byId.get(t.guestId)?.phone ?? null }));
    },

    async updateTravel(weddingId: number, id: number, patch: z.infer<typeof S.travelOpsInput>, by?: string) {
      const existing = await repo.getTravel(id);
      if (!existing || existing.weddingId !== weddingId) throw new GeError(404, "Travel record not found");
      if (patch.status === "arrived" && existing.direction !== "arrival") throw new GeError(400, "Only arrivals can be marked arrived");
      if (patch.status === "departed" && existing.direction !== "departure") throw new GeError(400, "Only departures can be marked departed");
      const updated = await repo.updateTravelOps(id, {
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.vehicle !== undefined ? { vehicle: patch.vehicle || null } : {}),
        ...(patch.driverName !== undefined ? { driverName: patch.driverName || null } : {}),
        ...(patch.driverPhone !== undefined ? { driverPhone: patch.driverPhone || null } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes || null } : {}),
      });
      if (!updated) throw new GeError(404, "Travel record not found");
      if (patch.status && patch.status !== existing.status) {
        if (existing.direction === "arrival") await core.updateGuest(existing.guestId, { arrivalStatus: patch.status === "arrived" ? "arrived" : "expected" });
        else await core.updateGuest(existing.guestId, { departureStatus: patch.status === "departed" ? "departed" : "expected" });
      }
      await logActivity({
        actor: by, action: "ge.travel.updated", entityType: "guest", entityId: existing.guestId, weddingId,
        before: { status: existing.status, vehicle: existing.vehicle }, after: { status: updated.status, vehicle: updated.vehicle },
      });
      return travelView(updated);
    },

    async plannerAnnouncements(weddingId: number) {
      await requireWedding(weddingId);
      const [list, reads, guests, events] = await Promise.all([
        repo.listAnnouncements(weddingId, false), repo.readCounts(weddingId), core.getGuestsByWedding(weddingId), core.getEventsByWedding(weddingId),
      ]);
      const attendance = new Map<number, Set<number>>();
      for (const e of events) {
        const rows = await core.getAttendanceByEvent(e.id);
        for (const r of rows) if (r.attending) attendance.set(r.guestId, (attendance.get(r.guestId) ?? new Set()).add(e.id));
      }
      return list.map((a) => {
        const audienceSize = guests.filter((g) => audienceMatches(a.audience, g, attendance.get(g.id) ?? new Set())).length;
        const readCount = reads.get(a.id) ?? 0;
        return { ...a, audienceSize, readCount };
      });
    },

    async createAnnouncement(weddingId: number, input: z.infer<typeof S.announcementInput>, by?: string) {
      await requireWedding(weddingId);
      if (input.audience.startsWith("event:")) {
        const ev = await core.getEvent(Number(input.audience.slice(6)));
        if (!ev || ev.weddingId !== weddingId) throw new GeError(400, "That event is not part of this wedding");
      }
      let row = await repo.createAnnouncement({ weddingId, title: input.title, body: input.body, audience: input.audience, pinned: input.pinned, createdBy: by });
      if (input.publish) row = (await repo.publishAnnouncement(row.id)) ?? row;
      await logActivity({ actor: by, action: input.publish ? "ge.announcement.published" : "ge.announcement.drafted", entityType: "announcement", entityId: row.id, weddingId, after: { audience: row.audience } });
      return row;
    },

    async publishAnnouncement(weddingId: number, id: number, by?: string) {
      const a = await repo.getAnnouncement(id);
      if (!a || a.weddingId !== weddingId) throw new GeError(404, "Announcement not found");
      const row = await repo.publishAnnouncement(id);
      await logActivity({ actor: by, action: "ge.announcement.published", entityType: "announcement", entityId: id, weddingId, after: { audience: a.audience } });
      return row;
    },

    async plannerPhotos(weddingId: number, status: PhotoStatus) {
      await requireWedding(weddingId);
      const [rows, names, counts] = await Promise.all([repo.photosByStatus(weddingId, status), guestNames(weddingId), repo.photoCounts(weddingId)]);
      return { counts, photos: rows.map((p) => ({ ...photoView(p, null), guestName: names.get(p.guestId) ?? "Unknown" })) };
    },

    async setPhotoStatus(weddingId: number, id: string, status: PhotoStatus, by?: string) {
      const p = await repo.getPhoto(id);
      if (!p || p.weddingId !== weddingId) throw new GeError(404, "Photo not found");
      const row = await repo.setPhotoStatus(id, status);
      await logActivity({ actor: by, action: `ge.photo.${status}`, entityType: "photo", entityId: id, weddingId, before: { status: p.status }, after: { status } });
      return row ? photoView(row, null) : null;
    },

    async plannerPosts(weddingId: number) {
      await requireWedding(weddingId);
      const [rows, names] = await Promise.all([repo.listPostsForModeration(weddingId), guestNames(weddingId)]);
      return rows.map((p) => ({ id: p.id, body: p.body, author: names.get(p.guestId) ?? "Unknown", status: p.status, reportCount: p.reportCount, createdAt: p.createdAt }));
    },

    async setPostStatus(weddingId: number, id: number, status: "visible" | "hidden", by?: string) {
      const p = await repo.getPost(id);
      if (!p || p.weddingId !== weddingId) throw new GeError(404, "Post not found");
      const row = await repo.setPostStatus(id, status);
      await logActivity({ actor: by, action: `ge.post.${status}`, entityType: "post", entityId: id, weddingId });
      return row;
    },

    async plannerRequests(weddingId: number) {
      await requireWedding(weddingId);
      const [rows, names] = await Promise.all([repo.listRequests(weddingId), guestNames(weddingId)]);
      return rows.map((r) => ({ ...r, guestName: names.get(r.guestId) ?? "Unknown" }));
    },

    async updateRequest(weddingId: number, id: number, patch: z.infer<typeof S.requestOpsInput>, by?: string) {
      const r = await repo.getRequest(id);
      if (!r || r.weddingId !== weddingId) throw new GeError(404, "Request not found");
      const row = await repo.updateRequest(id, {
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.assignee !== undefined ? { assignee: patch.assignee || null } : {}),
        ...(patch.resolutionNote !== undefined ? { resolutionNote: patch.resolutionNote || null } : {}),
      });
      await logActivity({ actor: by, action: "ge.request.updated", entityType: "guest_request", entityId: id, weddingId, before: { status: r.status }, after: { status: row?.status } });
      return row;
    },

    // ── RSVP AI ──
    async analyzeRsvp(weddingId: number, message: string, guestId: number | undefined, by?: string) {
      const wedding = await requireWedding(weddingId);
      const guests = await core.getGuestsByWedding(weddingId);
      const target = guestId !== undefined ? await requireGuest(weddingId, guestId) : undefined;
      const { analysis, engine } = await analyzeRsvpMessage(message, wedding);
      const stored = await repo.createAnalysis({ weddingId, guestId: target?.id ?? null, originalMessage: message, analysis, engine, createdBy: by });
      return {
        id: stored.id, engine, analysis, status: stored.status,
        candidates: target ? [] : matchGuestsByName(analysis.guest_name, guests).map((g) => ({ id: g.id, name: g.name, phone: g.phone })),
        replyDraft: draftReply(analysis, wedding),
        preview: target ? this.previewApply(analysis, target, wedding) : null,
      };
    },

    previewApply(analysis: RsvpAnalysis, guest: Guest, wedding: Pick<Wedding, "startDate">) {
      const patch = analysisToGuestPatch(analysis, guest);
      const travel = analysisToTravel(analysis, wedding);
      const changes: { field: string; from: string; to: string }[] = [];
      if (patch.rsvpStatus !== undefined && patch.rsvpStatus !== guest.rsvpStatus) changes.push({ field: "RSVP", from: String(guest.rsvpStatus), to: String(patch.rsvpStatus) });
      if (patch.familySize !== undefined && patch.familySize !== guest.familySize) changes.push({ field: "Party size", from: String(guest.familySize ?? 1), to: String(patch.familySize) });
      if (patch.roomRequired && !guest.roomRequired) changes.push({ field: "Room needed", from: "no", to: "yes" });
      if (patch.pickupRequired && !guest.pickupRequired) changes.push({ field: "Pickup needed", from: "no", to: "yes" });
      if (patch.notes) changes.push({ field: "Notes", from: "", to: patch.notes.split("\n").pop() ?? "" });
      if (travel.hasTravel) changes.push({ field: "Arrival", from: "", to: [travel.carrierNumber, toWallClock(travel.scheduledAt)].filter(Boolean).join(" · ") || "see notes" });
      return changes;
    },

    async previewForGuest(weddingId: number, analysisId: number, guestId: number) {
      const row = await repo.getAnalysis(analysisId);
      if (!row || row.weddingId !== weddingId) throw new GeError(404, "Analysis not found");
      const [wedding, guest] = [await requireWedding(weddingId), await requireGuest(weddingId, guestId)];
      return this.previewApply(row.analysis as RsvpAnalysis, guest, wedding);
    },

    async applyRsvp(weddingId: number, analysisId: number, guestId: number, by?: string) {
      const row = await repo.getAnalysis(analysisId);
      if (!row || row.weddingId !== weddingId) throw new GeError(404, "Analysis not found");
      if (row.status !== "proposed") throw new GeError(409, `This proposal was already ${row.status}`);
      const wedding = await requireWedding(weddingId);
      const guest = await requireGuest(weddingId, guestId);
      const analysis = row.analysis as RsvpAnalysis;

      const patch = analysisToGuestPatch(analysis, guest);
      const travel = analysisToTravel(analysis, wedding);
      if (travel.notes) patch.notes = patch.notes ? `${patch.notes}\n${travel.notes}` : guest.notes ? `${guest.notes}\n${travel.notes}` : travel.notes;
      if (travel.hasTravel && travel.scheduledAt) {
        await repo.upsertTravel({
          weddingId, guestId, direction: "arrival", mode: travel.mode, carrierNumber: travel.carrierNumber,
          scheduledAt: travel.scheduledAt, travellers: travel.travellers, needsTransfer: travel.needsTransfer, notes: null,
        });
        if (!guest.arrivalStatus || guest.arrivalStatus === "unknown") patch.arrivalStatus = "expected";
      }
      const updated = await core.updateGuest(guestId, patch);
      await repo.setAnalysisStatus(analysisId, "applied", by, guestId);
      await logActivity({
        actor: by, action: "ge.rsvp_ai.applied", entityType: "guest", entityId: guestId, weddingId,
        before: { rsvpStatus: guest.rsvpStatus, familySize: guest.familySize }, after: { rsvpStatus: updated?.rsvpStatus, familySize: updated?.familySize },
        metadata: { analysisId, engine: row.engine },
      });
      return { guestId, rsvpStatus: updated?.rsvpStatus, stage: computeRsvpStage(updated ?? guest, await repo.travelForGuest(guestId)) };
    },

    async dismissRsvp(weddingId: number, analysisId: number, by?: string) {
      const row = await repo.getAnalysis(analysisId);
      if (!row || row.weddingId !== weddingId) throw new GeError(404, "Analysis not found");
      if (row.status !== "proposed") throw new GeError(409, `This proposal was already ${row.status}`);
      await repo.setAnalysisStatus(analysisId, "dismissed", by);
    },

    async rsvpHistory(weddingId: number) {
      await requireWedding(weddingId);
      const [rows, names] = await Promise.all([repo.listAnalyses(weddingId), guestNames(weddingId)]);
      return rows.map((r) => ({ id: r.id, status: r.status, engine: r.engine, createdAt: r.createdAt, guestName: r.guestId ? names.get(r.guestId) ?? null : null, analysis: r.analysis, originalMessage: r.originalMessage }));
    },

    // ── Events and games ──
    async plannerEvents(weddingId: number) {
      const wedding = await requireWedding(weddingId);
      const events = await eventsWithDetails(weddingId);
      const out = [];
      for (const e of events) {
        const rows = await core.getAttendanceByEvent(e.id);
        out.push({
          id: e.id, name: e.name, day: e.day, date: eventDate(wedding, e).toISOString().slice(0, 10), startTime: e.startTime, endTime: e.endTime,
          venue: e.details?.venue ?? null, dressCode: e.details?.dressCode ?? null, description: e.details?.description ?? null, mapUrl: e.details?.mapUrl ?? null,
          attending: rows.filter((r) => r.attending).length,
        });
      }
      return out;
    },

    async setEventDetails(weddingId: number, eventId: number, input: z.infer<typeof S.eventDetailsInput>, by?: string) {
      const ev = await core.getEvent(eventId);
      if (!ev || ev.weddingId !== weddingId) throw new GeError(404, "Event not found");
      const current = (await repo.listEventDetails(weddingId)).find((d) => d.eventId === eventId);
      await repo.upsertEventDetails({
        eventId, weddingId,
        venue: input.venue !== undefined ? input.venue || null : current?.venue ?? null,
        dressCode: input.dressCode !== undefined ? input.dressCode || null : current?.dressCode ?? null,
        description: input.description !== undefined ? input.description || null : current?.description ?? null,
        mapUrl: input.mapUrl !== undefined ? input.mapUrl || null : current?.mapUrl ?? null,
      });
      await logActivity({ actor: by, action: "ge.event_details.updated", entityType: "event", entityId: eventId, weddingId });
    },

    async plannerGames(weddingId: number) {
      await requireWedding(weddingId);
      const [games, board] = await Promise.all([repo.listGames(weddingId), repo.leaderboard(weddingId, 10)]);
      const names = await guestNames(weddingId);
      return {
        games, // includes answers: planner-only
        leaderboard: board.map((r, i) => ({ rank: i + 1, name: names.get(r.guestId) ?? "Guest", score: r.score, maxScore: r.maxScore })),
      };
    },

    async createGame(weddingId: number, input: { kind: "couple_quiz" | "bride_or_groom"; title: string; questions: { id?: string; prompt: string; options: string[]; answerIndex: number; reveal?: string }[] }, by?: string) {
      await requireWedding(weddingId);
      const questions = normalizeQuestions(input.questions);
      const game = await repo.createGame({ weddingId, kind: input.kind, title: input.title, questions });
      await logActivity({ actor: by, action: "ge.game.created", entityType: "game", entityId: game.id, weddingId });
      return game;
    },
  };
}

export type GeService = ReturnType<typeof createService>;
