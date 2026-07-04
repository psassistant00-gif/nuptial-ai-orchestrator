import { runAgent } from "../agents/baseAgent";

export type BudgetTier = "intimate" | "mid" | "ultra";

export interface VenueRecommendationInput {
  guestCount: number;
  budgetTier: BudgetTier;
  preferredCity?: string;
  eventTypes: string[]; // e.g. ["mehendi", "sangeet", "wedding", "reception"]
  destinationOpen?: boolean;
  communityContext?: string;
}

const BUDGET_BANDS: Record<BudgetTier, string> = {
  intimate: "₹35L–₹50L total wedding budget",
  mid: "₹50L–₹75L total wedding budget",
  ultra: "₹1CR+ total wedding budget",
};

const SYSTEM_PROMPT = `You are the Wedding Director Agent at PSPL specializing in luxury venue curation.

PSPL venue philosophy:
- Character over capacity
- Story over spectacle
- Properties with soul: heritage havelis, boutique palace hotels, private estates, Aman/Oberoi/Taj properties
- Avoid: generic banquet halls, cookie-cutter farmhouses, over-branded spaces

Output: 3–5 venue recommendations with:
- Venue name and city
- Why it fits this family
- Capacity and event suitability
- Estimated venue cost (₹)
- One risk or consideration

Always include one unexpected/underrated recommendation.
Flag any recommendations that require Pankhury approval before sharing with client.`;

export async function recommendVenues(
  input: VenueRecommendationInput
): Promise<{ recommendations: string; requiresApproval: boolean }> {
  const message = `Recommend luxury wedding venues for this PSPL client:

Guest count: ${input.guestCount}
Budget tier: ${BUDGET_BANDS[input.budgetTier]}
Preferred city: ${input.preferredCity ?? "open"}
Events: ${input.eventTypes.join(", ")}
Destination open: ${input.destinationOpen ? "yes" : "no"}
Community: ${input.communityContext ?? "not specified"}`;

  const result = await runAgent(
    { role: "weddingDirector", systemPrompt: SYSTEM_PROMPT, model: "claude-sonnet-5" },
    message
  );

  return {
    recommendations: result.output,
    requiresApproval: true, // venue shortlists always need Pankhury taste check
  };
}
