import { runAgent } from "../agents/baseAgent";

export type WeddingTier = "35L" | "50L" | "1CR";

export interface BudgetConsultationInput {
  tier: WeddingTier;
  guestCount: number;
  eventDays: number;
  city: string;
  priorities?: string[]; // e.g. ["photography", "décor", "food"]
}

const TIER_CONTEXT: Record<WeddingTier, string> = {
  "35L": "intimate luxury — ₹30L–₹40L total spend, 100–150 guests, 2–3 events",
  "50L": "mid luxury — ₹45L–₹60L total spend, 150–250 guests, 3–4 events",
  "1CR": "ultra luxury — ₹90L–₹1.5CR total spend, 250–400 guests, 4–5 events",
};

const SYSTEM_PROMPT = `You are the Finance Agent at PSPL producing a wedding budget consultation framework.

Include:
1. Realistic allocation by category (venue, décor, catering, photography, music/entertainment, hospitality, misc)
2. Hidden costs most families miss
3. Where to invest vs. where to save for this tier
4. PSPL management fee context (15–20% of total spend)
5. Red flags that indicate budget misalignment

Output as a structured breakdown. Express all amounts in ₹.
Flag this output as requiring Pankhury review before sharing with client.`;

export async function generateBudgetConsultation(
  input: BudgetConsultationInput
): Promise<{ breakdown: string; requiresApproval: true }> {
  const message = `Generate a PSPL budget consultation for:

Tier: ${TIER_CONTEXT[input.tier]}
Guest count: ${input.guestCount}
Event days: ${input.eventDays}
City: ${input.city}
Client priorities: ${input.priorities?.join(", ") ?? "not specified"}`;

  const result = await runAgent(
    { role: "finance", systemPrompt: SYSTEM_PROMPT, model: "claude-sonnet-5" },
    message
  );

  return {
    breakdown: result.output,
    requiresApproval: true,
  };
}
