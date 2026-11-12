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
