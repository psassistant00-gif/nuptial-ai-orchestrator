import "../loadEnv";
import { storage } from "../storage";
import { closeDatabaseConnection } from "../database";

type SeedLead = {
  clientName: string;
  eventType: string;
  brideName: string;
  groomName: string;
  weddingTitle: string;
};

const initialLeads: SeedLead[] = [
  {
    clientName: "Mihika & Pancham",
    eventType: "Engagement",
    brideName: "Mihika",
    groomName: "Pancham",
    weddingTitle: "Mihika & Pancham Engagement",
  },
  {
    clientName: "Muskan & Shaurya",
    eventType: "Wedding",
    brideName: "Muskan",
    groomName: "Shaurya",
    weddingTitle: "Muskan & Shaurya Wedding",
  },
  {
    clientName: "Musa",
    eventType: "Wedding",
    brideName: "Musa",
    groomName: "TBD",
    weddingTitle: "Musa Wedding",
  },
];

function requireDatabaseUrl() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required. Refusing to seed real-data test records into in-memory storage.");
  }
}

function normalize(value: string | null | undefined) {
  return String(value || "").trim().toLowerCase();
}

async function findLead(clientName: string, eventType: string) {
  const leads = await storage.getLeads();
  return leads.find((lead) => normalize(lead.clientName) === normalize(clientName) && normalize(lead.eventType) === normalize(eventType));
}

async function findWedding(seed: SeedLead) {
  const weddings = await storage.getWeddings();
  return weddings.find((wedding) =>
    normalize(wedding.title) === normalize(seed.weddingTitle) ||
    (normalize(wedding.brideName) === normalize(seed.brideName) && normalize(wedding.groomName) === normalize(seed.groomName))
  );
}

async function ensureWedding(seed: SeedLead) {
  const existing = await findWedding(seed);
  if (existing) return { wedding: existing, created: false };

  const wedding = await storage.createWedding({
    title: seed.weddingTitle,
    brideName: seed.brideName,
    groomName: seed.groomName,
    startDate: "2026-12-31",
    endDate: "2026-12-31",
    venue: "TBD",
    totalGuests: 0,
    status: "planning",
    plannerId: null,
    clientId: null,
  });

  await storage.createActivityLog({
    actorUserId: null,
    action: "created",
    entityType: "wedding",
    entityId: String(wedding.id),
    weddingId: wedding.id,
    before: null,
    after: wedding,
    metadata: { source: "seed-initial-real-leads" },
  });

  return { wedding, created: true };
}

async function ensureLead(seed: SeedLead) {
  const existing = await findLead(seed.clientName, seed.eventType);
  if (existing) return { lead: existing, created: false };

  const lead = await storage.createLead({
    clientName: seed.clientName,
    eventType: seed.eventType,
    currentStage: "New",
    probability: "0.2",
    status: "active",
    source: "initial-real-data-test",
    notes: "Initial PSPL real-data test import. Placeholder fields should be completed during internal validation.",
    contactEmail: null,
    contactPhone: null,
    eventDate: null,
    budgetEstimate: null,
    lastContactDate: null,
    nextFollowUpDate: null,
    assignedPlanner: null,
  });

  return { lead, created: true };
}

async function main() {
  requireDatabaseUrl();

  const results = [];
  for (const seed of initialLeads) {
    const { lead, created: leadCreated } = await ensureLead(seed);
    const { wedding, created: weddingCreated } = await ensureWedding(seed);

    results.push({
      clientName: seed.clientName,
      eventType: seed.eventType,
      leadId: lead.id,
      leadCreated,
      weddingId: wedding.id,
      weddingCreated,
      tasks: [],
    });
  }

  console.log(JSON.stringify({
    ok: true,
    results,
  }, null, 2));
}

main()
  .then(() => closeDatabaseConnection())
  .catch(async (error) => {
    console.error(error instanceof Error ? error.message : error);
    await closeDatabaseConnection();
    process.exit(1);
  });
