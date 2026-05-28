import "../loadEnv";
import { storage } from "../storage";
import { closeDatabaseConnection } from "../database";
import bcrypt from "bcryptjs";

function requireDatabaseUrl() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required. Refusing to seed demo data into in-memory storage.");
  }
}

async function createActivity(action: string, entityType: string, entityId: string, weddingId: number, after: any, before: any = null) {
  await storage.createActivityLog({
    actorUserId: null,
    action,
    entityType,
    entityId,
    weddingId,
    before,
    after,
    metadata: { source: "seed-demo-wedding" },
  });
}

async function ensureProfile(name: string, email: string, role: string) {
  const existing = await storage.getUserByEmail(email);
  if (existing) return existing;

  const password = await bcrypt.hash(`demo-profile-only:${email}:${Date.now()}`, 10);
  return storage.createUser({
    username: email,
    email,
    name,
    role,
    password,
  });
}

async function main() {
  requireDatabaseUrl();

  const pankhury = await ensureProfile("Pankhury", "pankhury.internal@example.com", "admin");
  await ensureProfile("Harsh", "harsh.internal@example.com", "partner");
  await ensureProfile("Prabhakar", "prabhakar.internal@example.com", "wedding_planner_executive");
  await ensureProfile("Shah", "shah.internal@example.com", "wedding_planner_executive");
  const clientProfile = await ensureProfile("Mihika & Pancham", "mihika.pancham.client@example.com", "client");

  const existingWedding = (await storage.getWeddings()).find(
    (wedding) =>
      wedding.brideName === "Mihika" &&
      wedding.groomName === "Pancham" &&
      wedding.venue === "Manesar Farm",
  );

  const wedding = existingWedding ?? await storage.createWedding({
    title: "Mihika & Pancham Engagement",
    brideName: "Mihika",
    groomName: "Pancham",
    startDate: "2026-06-21",
    endDate: "2026-06-21",
    venue: "Manesar Farm",
    totalGuests: 120,
    status: "planning",
    plannerId: pankhury.id,
    clientId: clientProfile.id,
  });

  if (existingWedding && existingWedding.clientId !== clientProfile.id) {
    await storage.updateWedding(existingWedding.id, { clientId: clientProfile.id, plannerId: pankhury.id });
  }

  if (!existingWedding) {
    await createActivity("created", "wedding", String(wedding.id), wedding.id, wedding);
  }

  const guests = await storage.getGuestsByWedding(wedding.id);
  if (guests.length === 0) {
    const demoGuests = [
      { name: "Ananya Sharma", email: "ananya@example.com", phone: "9999000001", familySize: 2, rsvpStatus: "confirmed", dietaryPreferences: "Vegetarian", notes: "Bride side" },
      { name: "Rohan Mehta", email: "rohan@example.com", phone: "9999000002", familySize: 1, rsvpStatus: "pending", dietaryPreferences: null, notes: "Groom side" },
      { name: "Kavya Kapoor", email: "kavya@example.com", phone: "9999000003", familySize: 4, rsvpStatus: "confirmed", dietaryPreferences: "Jain meal", notes: "VIP guest" },
    ];

    for (const guestInput of demoGuests) {
      const guest = await storage.createGuest({ ...guestInput, weddingId: wedding.id });
      await createActivity("created", "guest", String(guest.id), wedding.id, guest);
    }
  }

  // Demo seeding intentionally does not create operational tasks.
  // Tasks must come from real lead follow-ups or planner-entered actions.

  const vendors = await storage.getVendorsByWedding(wedding.id);
  if (vendors.length === 0) {
    const demoVendors = [
      { name: "Manesar Farm Catering", category: "Catering", contactPerson: "Sahil", phone: "9999000011", email: "catering@example.com", status: "confirmed", notes: "Engagement dinner and welcome drinks" },
      { name: "Bloom & Brass Decor", category: "Decoration", contactPerson: "Ira", phone: "9999000012", email: "decor@example.com", status: "contracted", notes: "Floral stage, entrance tunnel, table styling" },
      { name: "Frame House Studio", category: "Photography", contactPerson: "Kabir", phone: "9999000013", email: "photo@example.com", status: "confirmed", notes: "Photo and video team for full event" },
    ];

    for (const vendorInput of demoVendors) {
      const vendor = await storage.createVendor(vendorInput);
      await storage.assignVendorToWedding(wedding.id, vendor.id);
      await createActivity("created", "vendor", String(vendor.id), wedding.id, vendor, null);
    }
  }

  const activity = await storage.getActivityLogsByWedding(wedding.id);
  console.log(JSON.stringify({
    ok: true,
    weddingId: wedding.id,
    title: wedding.title,
    guests: (await storage.getGuestsByWedding(wedding.id)).length,
    tasks: (await storage.getTasksByWedding(wedding.id)).length,
    vendors: (await storage.getVendorsByWedding(wedding.id)).length,
    activityLogs: activity.length,
  }, null, 2));
}

main()
  .then(() => closeDatabaseConnection())
  .catch(async (error) => {
    console.error(error instanceof Error ? error.message : error);
    await closeDatabaseConnection();
    process.exit(1);
  });
