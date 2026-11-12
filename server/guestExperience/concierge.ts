import type { Event, Guest, Wedding } from "@shared/schema";
import type { GeEventDetails, GeTravel } from "@shared/guestExperienceSchema";

/**
 * Deterministic FAQ concierge. It answers ONLY from this guest's own record and
 * the wedding's data, so it cannot invent details or leak another guest's
 * information. Anything it cannot answer is handed off to the wedding team.
 * (A smarter, Hermes-backed concierge can replace this behind the same shape.)
 */

export interface ConciergeEvent extends Event {
  details?: GeEventDetails;
}

export interface ConciergeContext {
  wedding: Wedding;
  events: ConciergeEvent[];
  guest: Guest;
  travel: GeTravel[];
}

export interface ConciergeAnswer {
  topic: "dress_code" | "schedule" | "venue" | "transport" | "room" | "food" | "emergency" | "human" | "unknown";
  answer: string;
  /** True when the guest should be offered "send this to the team". */
  handoff: boolean;
}

/** Event day N is startDate + (N - 1). Dates are calendar days, never timezone-shifted. */
export function eventDate(wedding: Pick<Wedding, "startDate">, event: Pick<Event, "day">): Date {
  const d = new Date(`${wedding.startDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Math.max(0, event.day - 1));
  return d;
}

export function formatDay(d: Date): string {
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

export function formatWallClock(d: Date | null | undefined): string {
  if (!d) return "";
  const date = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "UTC" });
  return `${date}, ${time}`;
}

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

function matchEvent(q: string, events: ConciergeEvent[]): ConciergeEvent | undefined {
  return events.find((e) => q.includes(e.name.toLowerCase()));
}

export function answerQuestion(rawQuestion: string, ctx: ConciergeContext): ConciergeAnswer {
  const q = rawQuestion.toLowerCase().trim();
  const { wedding, events, guest, travel } = ctx;
  const sorted = [...events].sort((a, b) => a.day - b.day || a.startTime.localeCompare(b.startTime));
  const one = matchEvent(q, sorted);
  const arrival = travel.find((t) => t.direction === "arrival");

  if (has(q, "human", "coordinator", "someone", "call me", "talk to", "speak to", "real person")) {
    return { topic: "human", handoff: true, answer: "Of course. I will pass this to the wedding team so a person can help you." };
  }

  if (has(q, "emergency", "urgent", "ambulance", "doctor", "medical", "hospital")) {
    const desk = process.env.GE_HELP_DESK_PHONE;
    return {
      topic: "emergency",
      handoff: true,
      answer: desk
        ? `For anything urgent, please call the wedding help desk on ${desk}. In a medical emergency, call 112 first.`
        : "In a medical emergency, call 112 first. I have flagged this for the wedding team, and you can send them details below.",
    };
  }

  if (has(q, "dress", "wear", "outfit", "attire", "clothes", "theme")) {
    const list = (one ? [one] : sorted).filter((e) => e.details?.dressCode);
    if (!list.length) return unknown("dress codes have not been shared yet");
    return {
      topic: "dress_code", handoff: false,
      answer: list.map((e) => `${e.name}: ${e.details!.dressCode}`).join("\n"),
    };
  }

  if (has(q, "pickup", "pick up", "pick-up", "airport", "transfer", "driver", "cab", "car", "vehicle", "station")) {
    if (!arrival) {
      return { topic: "transport", handoff: false, answer: "I do not have your travel details yet. Add them under Travel and the team can arrange your pickup." };
    }
    if (!arrival.needsTransfer) {
      return { topic: "transport", handoff: false, answer: "You have told us you do not need a transfer. If that has changed, update it under Travel or ask the team." };
    }
    if (!arrival.vehicle) {
      return { topic: "transport", handoff: true, answer: "Your pickup has not been assigned yet. The team confirms vehicles once your travel is verified. I can nudge them if you like." };
    }
    const driver = arrival.driverName ? ` Your driver is ${arrival.driverName}${arrival.driverPhone ? ` (${arrival.driverPhone})` : ""}.` : "";
    return { topic: "transport", handoff: false, answer: `Your pickup is arranged: ${arrival.vehicle}.${driver}` };
  }

  if (has(q, "room", "hotel", "check in", "check-in", "stay", "accommodation", "suite")) {
    if (guest.roomAllocated) return { topic: "room", handoff: false, answer: `Your room: ${guest.roomAllocated}.` };
    return {
      topic: "room", handoff: !!guest.roomRequired,
      answer: guest.roomRequired
        ? "Your room has not been allocated yet. The team assigns rooms closer to the date, and I can nudge them if you like."
        : "I do not have a room request for you. If you need accommodation, ask the team below.",
    };
  }

  if (has(q, "food", "menu", "eat", "meal", "dinner", "lunch", "vegetarian", "jain", "vegan", "allerg", "diet")) {
    return {
      topic: "food", handoff: true,
      answer: guest.dietaryPreferences
        ? `We have this on file for you: ${guest.dietaryPreferences}. I do not have the menus yet. Tell the team if anything should change.`
        : "I do not have menu details to share. If you have dietary needs or allergies, please tell the team below.",
    };
  }

  if (has(q, "where", "venue", "location", "address", "map", "directions", "how do i get")) {
    const e = one;
    if (e?.details?.venue) return { topic: "venue", handoff: false, answer: `${e.name} is at ${e.details.venue}.${e.details.mapUrl ? ` Map: ${e.details.mapUrl}` : ""}` };
    return { topic: "venue", handoff: false, answer: `The celebrations are at ${wedding.venue}.` };
  }

  if (has(q, "when", "what time", "time", "schedule", "itinerary", "start", "today", "tomorrow", "program", "agenda", "event")) {
    const list = one ? [one] : sorted;
    if (!list.length) return unknown("the schedule has not been published yet");
    return {
      topic: "schedule", handoff: false,
      answer: list.map((e) => `${e.name}: ${formatDay(eventDate(wedding, e))}, ${e.startTime}${e.endTime ? ` to ${e.endTime}` : ""}${e.details?.venue ? ` at ${e.details.venue}` : ""}`).join("\n"),
    };
  }

  return unknown("I do not have that detail");

  function unknown(reason: string): ConciergeAnswer {
    return { topic: "unknown", handoff: true, answer: `Sorry, ${reason}. I would rather not guess. I can send your question to the wedding team.` };
  }
}
