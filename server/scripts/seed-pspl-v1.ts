import { storage } from "../storage";

async function seed() {
  console.log("Seeding PSPL V1 data...");

  const existingWeddings = await storage.getWeddings();
  if (existingWeddings.some(w => w.title?.includes("Anuj") || w.brideName === "Deepika")) {
    console.log("Already seeded, skipping.");
    return;
  }

  await storage.createVendor({
    name: "Royal Feast Caterers",
    category: "catering",
    phone: "+91-9876543210",
    email: "royalfeast@example.com",
    city: "Udaipur",
    status: "active",
    notes: "Preferred caterer for Udaipur events",
  } as any);

  await storage.createLead({
    clientName: "Rahul & Priya Sharma",
    contactPhone: "+91-9876543001",
    contactEmail: "rahul.priya@example.com",
    source: "referral",
    currentStage: "Proposal Sent",
    status: "active",
    budgetEstimate: "5000000",
    eventDate: "2025-02-14",
    notes: "Destination wedding at Udaipur",
    nextFollowUpDate: new Date("2024-07-10"),
  } as any);

  const wedding1 = await storage.createWedding({
    brideName: "Deepika",
    groomName: "Anuj",
    title: "Anuj & Deepika Sharma Wedding",
    startDate: "2025-03-15",
    endDate: "2025-03-17",
    venue: "Taj Lake Palace, Udaipur",
    status: "planning",
    totalGuests: 0,
  });

  await storage.createGuest({
    weddingId: wedding1.id,
    name: "Ramesh Sharma",
    phone: "+91-9876541001",
    email: "ramesh@example.com",
    rsvpStatus: "confirmed",
    familySide: "groom",
    city: "Delhi",
    vipFlag: true,
    roomRequired: true,
  } as any);

  await storage.createTask({
    weddingId: wedding1.id,
    title: "Confirm caterer menu selection",
    priority: "high",
    status: "pending",
    dueDate: "2024-07-15",
    assignedTo: null,
  });

  await storage.createPsplLead({
    brideName: "Priya",
    groomName: "Rahul",
    familyName: "Sharma",
    phone: "+91-9876543001",
    email: "priya.rahul@example.com",
    leadSource: "referral",
    weddingCity: "Udaipur",
    weddingDestination: "Taj Lake Palace",
    budgetMin: 4000000,
    budgetMax: 7000000,
    status: "proposal_sent",
    leadTemperature: "hot",
    planningFeeQuoted: 350000,
    notes: "High priority lead",
  });

  console.log("Seed complete!");
}

seed().catch(console.error);
