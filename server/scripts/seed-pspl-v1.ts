import { storage } from "../storage";

const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
};

async function seed() {
  console.log("🌱 Seeding PSPL V1 data...");

  const existingWeddings = await storage.getWeddings();
  const existingLeads = await storage.getLeads();
  if (
    existingWeddings.some((w) => w.title?.includes("Anuj & Deepika Sharma")) ||
    existingLeads.some((l) => l.clientName === "Arjun Mehta & Kavya Nair")
  ) {
    console.log("✅ Already seeded, skipping.");
    return;
  }

  // ─── Leads (using leadsPipeline) ─────────────────────────────────────────────
  const leadsData = [
    { clientName: "Arjun Mehta & Kavya Nair", contactPhone: "9876543210", source: "referral", currentStage: "VC Done", status: "active", probability: "0.7", budgetEstimate: "3000000", importantNotes: "Udaipur palace. Hot lead.", nextFollowUpDate: new Date(Date.now() + 86400000) },
    { clientName: "Rohit & Priya Kapoor", contactPhone: "9876543211", source: "website", currentStage: "Proposal Sent", status: "active", probability: "0.5", budgetEstimate: "1700000", importantNotes: "Delhi, flexible dates" },
    { clientName: "Sameer Joshi & Naina Singh", contactPhone: "9876543212", source: "social", currentStage: "Follow-Up", status: "active", probability: "0.8", budgetEstimate: "4500000", importantNotes: "Goa beach wedding" },
    { clientName: "Vikram & Aditi Sharma", contactPhone: "9876543213", source: "referral", currentStage: "Call Booked", status: "active", probability: "0.2", budgetEstimate: "1000000" },
    { clientName: "Karan Malhotra & Simran Bedi", contactPhone: "9876543214", source: "instagram", currentStage: "New", status: "active", probability: "0.3", budgetEstimate: "2150000", importantNotes: "Jaipur Dec 2025" },
    { clientName: "Anuj & Deepika Verma", contactPhone: "9876543215", source: "referral", currentStage: "Won", status: "won", probability: "1", budgetEstimate: "3000000", importantNotes: "Manali farm resort, confirmed" },
    { clientName: "Nikhil & Riya Gupta", contactPhone: "9876543216", source: "website", currentStage: "Lost", status: "lost", probability: "0", budgetEstimate: "1000000", wonLostReason: "Budget mismatch" },
    { clientName: "Aditya & Meghna Pandey", contactPhone: "9876543217", source: "referral", currentStage: "Call Booked", status: "active", probability: "0.4", budgetEstimate: "2500000", importantNotes: "Rishikesh destination" },
  ];
  for (const l of leadsData) {
    await storage.createLead({ ...l, updatedAt: new Date() } as any);
  }
  console.log("  ✓ 8 leads (leadsPipeline)");

  // ─── Weddings ─────────────────────────────────────────────────────────────────
  const wedding1 = await storage.createWedding({
    title: "Anuj & Deepika Sharma Wedding",
    groomName: "Anuj Verma",
    brideName: "Deepika Sharma",
    startDate: "2025-12-15",
    endDate: "2025-12-17",
    venue: "Manali Farm Resort",
    totalGuests: 180,
    status: "confirmed",
    importantNotes: "3-day celebration. Bride: Delhi. Groom: Mumbai.",
    riskNotes: "",
  });
  const wedding2 = await storage.createWedding({
    title: "Mihika & Pancham Engagement",
    groomName: "Pancham Khanna",
    brideName: "Mihika Agarwal",
    startDate: "2026-01-10",
    endDate: "2026-01-11",
    venue: "Manesar Farm",
    totalGuests: 120,
    status: "planning",
  });
  console.log("  ✓ 2 weddings");

  // ─── Vendors ─────────────────────────────────────────────────────────────────
  const [rajdhani, floral, moments, royal] = await Promise.all([
    storage.createVendor({ name: "Rajdhani Caterers", category: "catering", contactPerson: "Rajesh Sharma", phone: "9811111111", email: "rajdhani@pspl.in", status: "confirmed" }),
    storage.createVendor({ name: "Floral Dreams", category: "decoration", contactPerson: "Pooja Gupta", phone: "9811111112", email: "floral@pspl.in", status: "confirmed" }),
    storage.createVendor({ name: "Moments Photography", category: "photography", contactPerson: "Aryan Singh", phone: "9811111113", email: "moments@pspl.in", status: "confirmed" }),
    storage.createVendor({ name: "Royal Sounds", category: "music", contactPerson: "DJ Amit", phone: "9811111114", email: "royal@pspl.in", status: "confirmed" }),
  ]);
  console.log("  ✓ 4 vendors");

  // Assign vendors
  for (const { vendorId, contractAmount } of [
    { vendorId: rajdhani.id, contractAmount: 800000 },
    { vendorId: floral.id, contractAmount: 600000 },
    { vendorId: moments.id, contractAmount: 300000 },
    { vendorId: royal.id, contractAmount: 150000 },
  ]) {
    await storage.createWeddingVendorAssignment({ weddingId: wedding1.id, vendorId, contractAmount, status: "confirmed" });
  }
  console.log("  ✓ vendor assignments");

  // ─── Guests ──────────────────────────────────────────────────────────────────
  for (const g of [
    { name: "Meena Sharma", phone: "9900001111", rsvpStatus: "confirmed", familySide: "bride", vipFlag: true, roomRequired: true },
    { name: "Rajesh Sharma", phone: "9900001112", rsvpStatus: "confirmed", familySide: "bride", vipFlag: true, roomRequired: true },
    { name: "Deepika Mehta", phone: "9900001113", rsvpStatus: "confirmed", familySide: "bride" },
    { name: "Suresh Verma", phone: "9900001114", rsvpStatus: "pending", familySide: "groom", roomRequired: true },
    { name: "Anita Verma", phone: "9900001115", rsvpStatus: "pending", familySide: "groom" },
    { name: "Col R.K. Malhotra", phone: "9900001116", rsvpStatus: "confirmed", familySide: "common", vipFlag: true, roomRequired: true, specialHandlingNotes: "Wheelchair access required" },
    { name: "Priya Anuj", phone: "9900001117", rsvpStatus: "confirmed", familySide: "groom" },
    { name: "Sneha Kapoor", phone: "9900001118", rsvpStatus: "declined", familySide: "common" },
  ]) {
    await storage.createGuest({ weddingId: wedding1.id, ...g } as any);
  }
  console.log("  ✓ 8 guests");

  // ─── Tasks ───────────────────────────────────────────────────────────────────
  for (const t of [
    { weddingId: wedding1.id, title: "Confirm catering menu with Rajdhani", priority: "high", dueDate: addDays(3), status: "pending" },
    { weddingId: wedding1.id, title: "Send guest list to Manali venue", priority: "high", dueDate: addDays(7), status: "pending" },
    { weddingId: wedding1.id, title: "Collect balance planning fee payment", priority: "high", dueDate: addDays(-1), status: "pending" },
    { weddingId: wedding1.id, title: "Book Manali transport for 180 guests", priority: "medium", dueDate: addDays(10), status: "pending" },
    { weddingId: wedding2.id, title: "Follow up Arjun Mehta re: Udaipur dates", priority: "high", dueDate: addDays(1), status: "pending" },
    { weddingId: wedding2.id, title: "Send proposal to Sameer Joshi", priority: "medium", dueDate: addDays(2), status: "pending" },
  ]) {
    await storage.createTask(t as any);
  }
  console.log("  ✓ 6 tasks");

  // ─── Payment schedules ───────────────────────────────────────────────────────
  for (const p of [
    { weddingId: wedding1.id, type: "planning_fee", description: "Planning fee tranche 1", amount: 150000, paidAmount: 150000, status: "paid" },
    { weddingId: wedding1.id, type: "planning_fee", description: "Planning fee balance", amount: 100000, paidAmount: 0, dueDate: "2025-12-01", status: "overdue" },
    { weddingId: wedding1.id, type: "vendor_advance", description: "Rajdhani advance", amount: 200000, paidAmount: 200000, status: "paid" },
    { weddingId: wedding1.id, type: "vendor_advance", description: "Floral Dreams advance", amount: 300000, paidAmount: 300000, status: "paid" },
    { weddingId: wedding1.id, type: "vendor_final", description: "Rajdhani final balance", amount: 600000, paidAmount: 0, dueDate: "2025-12-12", status: "pending" },
  ]) {
    await storage.createPaymentSchedule(p as any);
  }
  console.log("  ✓ 5 payment schedule entries");

  // ─── Budget ──────────────────────────────────────────────────────────────────
  await storage.upsertBudget(wedding1.id, {
    totalClientBudget: 3000000,
    planningFee: 250000,
    planningFeePaid: 150000,
    vendorBudget: 2000000,
    totalVendorPaid: 700000,
    totalVendorDue: 1300000,
    profitMargin: 350000,
  });
  console.log("  ✓ Budget summary");

  // ─── PsplLeads ───────────────────────────────────────────────────────────────
  for (const l of [
    { brideName: "Arjun", groomName: "Kavya", phone: "9876543210", weddingDestination: "Udaipur", budgetMin: 2500000, budgetMax: 3500000, status: "vc_done", leadTemperature: "hot" },
    { brideName: "Sameer", groomName: "Naina", phone: "9876543212", weddingDestination: "Goa", budgetMin: 4000000, budgetMax: 5000000, status: "negotiation", leadTemperature: "hot" },
    { brideName: "Karan", groomName: "Simran", phone: "9876543214", weddingCity: "Jaipur", budgetMin: 1800000, budgetMax: 2500000, status: "new", leadTemperature: "warm" },
    { brideName: "Aditya", groomName: "Meghna", phone: "9876543217", weddingDestination: "Rishikesh", budgetMin: 2200000, budgetMax: 2800000, status: "contacted", leadTemperature: "warm" },
  ]) {
    await storage.createPsplLead(l);
  }
  console.log("  ✓ 4 pspl_leads");

  console.log("\n✅ PSPL V1 seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
