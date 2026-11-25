import type { IStorage } from "../storage";
import type { GeRepo } from "./repo";
import type { GeService } from "./service";

/**
 * Fictional demo wedding (Aditi & Rohan, Udaipur). Every name, phone number and
 * email here is invented. Phone numbers start with 0, so they cannot be a real
 * Indian mobile and a stray wa.me link reaches nobody.
 */

export const DEMO_TITLE = "The Aditi & Rohan Celebration";

const GUESTS: { name: string; side: "bride" | "groom" | "common"; city: string }[] = [
  { name: "Priya Mehra", side: "bride", city: "Delhi" }, { name: "Arjun Kapoor", side: "groom", city: "Mumbai" },
  { name: "Neha Malhotra", side: "bride", city: "Gurugram" }, { name: "Vikram Singh Rathore", side: "groom", city: "Jaipur" },
  { name: "Ananya Iyer", side: "bride", city: "Bengaluru" }, { name: "Rahul Khanna", side: "groom", city: "Chandigarh" },
  { name: "Simran Kaur", side: "common", city: "Ludhiana" }, { name: "Karan Bhatia", side: "groom", city: "Delhi" },
  { name: "Meera Nair", side: "bride", city: "Kochi" }, { name: "Aditya Joshi", side: "groom", city: "Pune" },
  { name: "Isha Verma", side: "bride", city: "Lucknow" }, { name: "Siddharth Rao", side: "common", city: "Hyderabad" },
  { name: "Tanvi Desai", side: "bride", city: "Ahmedabad" }, { name: "Rohit Agarwal", side: "groom", city: "Kolkata" },
  { name: "Kavya Reddy", side: "bride", city: "Chennai" }, { name: "Manav Chopra", side: "groom", city: "Delhi" },
  { name: "Pooja Bansal", side: "common", city: "Noida" }, { name: "Nikhil Saxena", side: "groom", city: "Bhopal" },
  { name: "Divya Menon", side: "bride", city: "Mumbai" }, { name: "Harsh Vardhan Sethi", side: "groom", city: "Delhi" },
  { name: "Riya Ghosh", side: "bride", city: "Kolkata" }, { name: "Abhishek Tiwari", side: "common", city: "Varanasi" },
  { name: "Shreya Pillai", side: "bride", city: "Bengaluru" }, { name: "Gaurav Mishra", side: "groom", city: "Indore" },
  { name: "Aarti Chauhan", side: "common", city: "Dehradun" }, { name: "Dev Oberoi", side: "groom", city: "Delhi" },
  { name: "Sanjana Bedi", side: "bride", city: "Amritsar" }, { name: "Yash Thakur", side: "groom", city: "Shimla" },
  { name: "Lakshmi Krishnan", side: "common", city: "Chennai" }, { name: "Mohit Dutta", side: "common", city: "Kolkata" },
];

const EVENTS = [
  { name: "Welcome Dinner", day: 1, startTime: "19:30", endTime: "22:30", venue: "The Lakeside Courtyard", dressCode: "Indian Chic", description: "An intimate evening of music, conversations and celebrations." },
  { name: "Haldi", day: 2, startTime: "10:30", endTime: "13:00", venue: "The Garden Pavilion", dressCode: "Shades of Sunshine", description: "A joyful morning filled with turmeric, flowers and laughter." },
  { name: "Sangeet", day: 2, startTime: "19:00", endTime: "23:30", venue: "The Royal Ballroom", dressCode: "Glamorous Indian", description: "An unforgettable evening of performances and dancing." },
  { name: "Wedding Ceremony", day: 3, startTime: "17:00", endTime: "20:00", venue: "The Sunset Mandap", dressCode: "Traditional Festive", description: "Join us as two families become one." },
  { name: "Wedding Reception", day: 3, startTime: "20:00", endTime: "23:30", venue: "The Palace Lawns", dressCode: "Black Tie Indian", description: "An evening of celebration under the stars." },
];

const QUIZ = [
  { prompt: "Where did Aditi and Rohan first meet?", options: ["A friend's Diwali party", "College library", "A flight to Goa", "A cooking class"], answerIndex: 0, reveal: "Under a thousand fairy lights, of course." },
  { prompt: "Who said \"I love you\" first?", options: ["Aditi", "Rohan", "Both at once", "Neither, a dog did"], answerIndex: 1, reveal: "Rohan, three weeks in, over cold coffee." },
  { prompt: "Rohan's most-ordered takeaway?", options: ["Butter chicken", "Masala dosa", "Pav bhaji", "Biryani"], answerIndex: 2, reveal: "Pav bhaji, extra butter." },
  { prompt: "Aditi's dream holiday?", options: ["Kyoto in cherry blossom season", "Santorini", "A Ladakh road trip", "Safari in Kenya"], answerIndex: 0, reveal: "Kyoto is next on the list." },
  { prompt: "Where did Rohan propose?", options: ["A Mumbai rooftop", "By Lake Pichola", "A Delhi cafe", "On a train"], answerIndex: 1, reveal: "Right here in Udaipur, by the water." },
];

const BRIDE_OR_GROOM = [
  { prompt: "Who plans every trip down to the minute?", options: ["Aditi", "Rohan", "Both"], answerIndex: 0 },
  { prompt: "Who is always running late?", options: ["Aditi", "Rohan", "Both"], answerIndex: 1 },
  { prompt: "Who cries at advertisements?", options: ["Aditi", "Rohan", "Both"], answerIndex: 2 },
  { prompt: "Who gets lost with Google Maps open?", options: ["Aditi", "Rohan", "Both"], answerIndex: 1 },
  { prompt: "Who first said \"let's get a dog\"?", options: ["Aditi", "Rohan", "Both"], answerIndex: 0 },
];

export interface SeedResult {
  weddingId: number;
  guestCount: number;
  created: boolean;
  demoLinks: { name: string; url: string }[];
}

export async function seedGuestDemo(deps: { core: IStorage; repo: GeRepo; service: GeService; baseUrl: string }): Promise<SeedResult> {
  const { core, repo, service, baseUrl } = deps;
  if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed demo data in production.");

  const existing = (await core.getWeddings()).find((w) => w.title === DEMO_TITLE);
  let weddingId: number;
  let created = false;

  if (existing) {
    weddingId = existing.id;
  } else {
    created = true;
    const wedding = await core.createWedding({
      title: DEMO_TITLE, groomName: "Rohan", brideName: "Aditi", startDate: "2027-02-12", endDate: "2027-02-14",
      venue: "Lakeside Palace Resort, Udaipur", totalGuests: GUESTS.length, status: "confirmed",
      importantNotes: "DEMO DATA. Fictional wedding for the Guest Experience demo.",
    });
    weddingId = wedding.id;

    const events = [];
    for (const e of EVENTS) {
      const ev = await core.createEvent({ weddingId, name: e.name, day: e.day, startTime: e.startTime, endTime: e.endTime, expectedGuests: 30, status: "planned" });
      await repo.upsertEventDetails({ eventId: ev.id, weddingId, venue: e.venue, dressCode: e.dressCode, description: e.description, mapUrl: null });
      events.push(ev);
    }

    const guests = [];
    for (let i = 0; i < GUESTS.length; i++) {
      const g = GUESTS[i];
      const rsvp = i < 18 ? "confirmed" : i < 21 ? "declined" : "pending";
      const guest = await core.createGuest({
        weddingId, name: g.name, email: `guest${String(i + 1).padStart(2, "0")}@example.com`,
        phone: `00000000${String(i + 1).padStart(2, "0")}`, familySize: rsvp === "confirmed" ? 1 + (i % 4) : 1,
        rsvpStatus: rsvp, familySide: g.side, city: g.city, dietaryPreferences: i % 5 === 0 ? "Jain" : i % 7 === 0 ? "Vegetarian" : null,
        roomRequired: rsvp === "confirmed" && i % 3 !== 2, roomAllocated: rsvp === "confirmed" && i < 5 ? `Lake View ${201 + i}` : null,
      });
      guests.push(guest);
      if (rsvp !== "pending") {
        for (const ev of events) await core.createGuestEvent({ guestId: guest.id, eventId: ev.id, attending: rsvp === "confirmed" });
      }
    }

    // Travel for a mix of confirmed guests. Guest #0 (Priya) is left without travel for the live demo.
    const arrivalModes = ["flight", "flight", "train", "flight", "flight", "train", "flight", "flight", "road", "flight"];
    for (let i = 1; i < 10; i++) {
      const g = guests[i];
      const day = 11 + (i % 2);
      const needsTransfer = arrivalModes[i] !== "road";
      const t = await repo.upsertTravel({
        weddingId, guestId: g.id, direction: "arrival", mode: arrivalModes[i],
        carrierNumber: arrivalModes[i] === "flight" ? `6E ${2400 + i * 7}` : arrivalModes[i] === "train" ? `Train 1295${i}` : null,
        scheduledAt: new Date(Date.UTC(2027, 1, day, 9 + i, 15)), travellers: g.familySize ?? 1, needsTransfer, notes: null,
      });
      await core.updateGuest(g.id, { pickupRequired: needsTransfer, arrivalStatus: "expected" });
      if (i <= 3) await repo.updateTravelOps(t.id, { status: "verified", vehicle: "Innova Crysta (RJ 27 TA 4821)", driverName: "Mahendra", driverPhone: "0000000000" });
    }

    await service.createAnnouncement(weddingId, {
      title: "Welcome to Udaipur", body: "We cannot wait to celebrate with you. Your itinerary, dress codes and travel details are all here. If anything is unclear, ask the concierge.",
      audience: "all", pinned: true, publish: true,
    });
    const haldi = events.find((e) => e.name === "Haldi")!;
    await service.createAnnouncement(weddingId, {
      title: "Haldi: bring something you do not mind staining", body: "Turmeric is generous with colour. Wear yellow or white, and leave the silk at the hotel.",
      audience: `event:${haldi.id}`, pinned: false, publish: true,
    });
    await service.createAnnouncement(weddingId, {
      title: "Sangeet performance sign-ups", body: "Draft: sign-ups close tonight at 9pm. Add your name at the concierge desk.", audience: "all", pinned: false, publish: false,
    });

    await service.createGame(weddingId, { kind: "couple_quiz", title: "How well do you know Aditi & Rohan?", questions: QUIZ });
    await service.createGame(weddingId, { kind: "bride_or_groom", title: "Bride or Groom?", questions: BRIDE_OR_GROOM });

    await repo.createRequest({ weddingId, guestId: guests[2].id, category: "room", body: "Could we have a room closer to the lift? My mother uses a walking stick." });
    await repo.createRequest({ weddingId, guestId: guests[4].id, category: "food", body: "Please confirm Jain options at the Welcome Dinner." });
    await repo.createPost({ weddingId, guestId: guests[3].id, body: "Landing in Udaipur on the 11th. Anyone sharing a cab from the airport?" });
    await repo.createPost({ weddingId, guestId: guests[8].id, body: "So excited to finally meet Aditi's side of the family!" });
  }

  await ensureBusinessLayer(core, repo, weddingId);

  // Always (re)issue links for two demo guests so a fresh set of URLs is printed.
  const guests = await core.getGuestsByWedding(weddingId);
  const demo = guests.filter((g) => g.name === "Priya Mehra" || g.name === "Arjun Kapoor");
  const demoLinks = [];
  for (const g of demo) {
    const l = await service.issueLink(weddingId, g.id, undefined, baseUrl);
    demoLinks.push({ name: g.name, url: l.url });
  }
  return { weddingId, guestCount: guests.length, created, demoLinks };
}

/**
 * Idempotent: adds what a planner needs to see on a complete destination wedding
 * (extra events, client-facing payment schedule, internal vendor costs). Each piece
 * is created only if missing, so it also upgrades an older demo. All figures are invented.
 * The couple is deliberately NOT linked here: the planner invites them through the real
 * "Couple access" flow, using an email the founder controls.
 */
async function ensureBusinessLayer(core: IStorage, repo: GeRepo, weddingId: number) {
  const events = await core.getEventsByWedding(weddingId);
  const extra = [
    { name: "Mehendi & Poolside Lunch", day: 2, startTime: "13:30", endTime: "16:30", venue: "The Palace Pool Terrace", dressCode: "Pastel Indian", description: "Henna artists, live ghazals and a long lunch above the lake. Shade and cold drinks all afternoon." },
    { name: "Farewell Brunch", day: 4, startTime: "10:30", endTime: "13:00", venue: "The Lakeside Courtyard", dressCode: "Relaxed Resort", description: "A slow goodbye brunch. Airport and station transfers leave from the porch every thirty minutes." },
  ];
  for (const e of extra) {
    if (events.some((x) => x.name === e.name)) continue;
    const ev = await core.createEvent({ weddingId, name: e.name, day: e.day, startTime: e.startTime, endTime: e.endTime, expectedGuests: 30, status: "planned" });
    await repo.upsertEventDetails({ eventId: ev.id, weddingId, venue: e.venue, dressCode: e.dressCode, description: e.description, mapUrl: null });
    for (const g of await core.getGuestsByWedding(weddingId)) {
      if (g.rsvpStatus === "confirmed") await core.createGuestEvent({ guestId: g.id, eventId: ev.id, attending: true });
    }
  }

  // Client-facing payment schedule (the couple sees this).
  if ((await core.getPaymentSchedules({ weddingId })).length === 0) {
    const rows = [
      { type: "advance", description: "Booking advance", amount: 1500000, paidAmount: 1500000, dueDate: "2026-09-15", status: "paid" },
      { type: "installment", description: "Venue and hospitality instalment", amount: 2500000, paidAmount: 2500000, dueDate: "2026-11-01", status: "paid" },
      { type: "installment", description: "Design and decor instalment", amount: 2000000, paidAmount: 0, dueDate: "2026-12-20", status: "pending" },
      { type: "installment", description: "Guest travel and logistics instalment", amount: 1500000, paidAmount: 0, dueDate: "2027-01-10", status: "pending" },
      { type: "final", description: "Final balance, due one week before the wedding", amount: 2500000, paidAmount: 0, dueDate: "2027-02-05", status: "pending" },
    ];
    for (const r of rows) await core.createPaymentSchedule({ weddingId, ...r } as any);
  }

  // Internal procurement data (must never reach the couple): vendors, costs, margin.
  if ((await core.getVendorsByWedding(weddingId)).length === 0) {
    const vendors = [
      { name: "Aravali Banquets & Catering (demo)", category: "Catering", contactPerson: "Demo Contact", phone: "0000000001", email: "catering@example.com", status: "confirmed", cost: 3200000, paid: 1600000 },
      { name: "Marigold Studio Decor (demo)", category: "Decoration", contactPerson: "Demo Contact", phone: "0000000002", email: "decor@example.com", status: "contracted", cost: 2600000, paid: 800000 },
      { name: "Lens & Lantern Films (demo)", category: "Photography", contactPerson: "Demo Contact", phone: "0000000003", email: "photo@example.com", status: "confirmed", cost: 900000, paid: 300000 },
    ];
    for (const v of vendors) {
      const created = await core.createVendor({ name: v.name, category: v.category, contactPerson: v.contactPerson, phone: v.phone, email: v.email, status: v.status, notes: "DEMO DATA. Internal rate, not for the couple." } as any);
      await core.assignVendorToWedding(weddingId, created.id);
      await core.createBudgetItem({ weddingId, vendorId: created.id, category: v.category.toLowerCase(), description: `${v.category} (internal cost)`, estimatedCost: v.cost, actualCost: v.cost, paidAmount: v.paid, status: "approved", paymentStatus: v.paid >= v.cost ? "paid" : "partial", notes: "Internal procurement cost" } as any);
    }
    await core.upsertBudget(weddingId, { totalClientBudget: 10000000, planningFee: 1500000, planningFeePaid: 1500000, vendorBudget: 6700000, totalVendorPaid: 2700000, totalVendorDue: 4000000, profitMargin: 1800000, notes: "DEMO DATA. Internal margin, never shown to the couple." } as any);
  }
}
