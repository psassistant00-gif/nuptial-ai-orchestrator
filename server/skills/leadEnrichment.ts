import { runAgent } from "../agents/baseAgent";

export interface LeadEnrichmentInput {
  name: string;
  phone?: string;
  email?: string;
  source?: string;
  notes?: string;
}

export interface LeadEnrichmentResult {
  briefing: string;
  qualificationScore: "Hot" | "Warm" | "Cold" | "Unknown";
  suggestedNextAction: string;
  requiresApproval: boolean;
}

const SYSTEM_PROMPT = `You are a luxury client intelligence analyst for PSPL.

Given a new lead's details, produce:
1. A research briefing (family background, company, social signals if available)
2. Qualification score: Hot (budget clear + date set + decision maker), Warm (interested but unclear), Cold (misaligned or unresponsive)
3. Suggested next action for Pankhury

Output as JSON:
{
  "briefing": "...",
  "qualificationScore": "Hot|Warm|Cold|Unknown",
  "suggestedNextAction": "..."
}

Be specific. No generic observations. If you can't determine something, say so.`;

export async function enrichLead(
  input: LeadEnrichmentInput
): Promise<LeadEnrichmentResult> {
  const message = `New PSPL lead:
Name: ${input.name}
Phone: ${input.phone ?? "not provided"}
Email: ${input.email ?? "not provided"}
Source: ${input.source ?? "unknown"}
Notes: ${input.notes ?? "none"}

Research and qualify this lead.`;

  const result = await runAgent(
    { role: "sales", systemPrompt: SYSTEM_PROMPT, model: "claude-haiku-4-5-20251001" },
    message
  );

  try {
    const parsed = JSON.parse(result.output);
    return {
      briefing: parsed.briefing ?? result.output,
      qualificationScore: parsed.qualificationScore ?? "Unknown",
      suggestedNextAction: parsed.suggestedNextAction ?? "Review manually",
      requiresApproval: false,
    };
  } catch {
    return {
      briefing: result.output,
      qualificationScore: "Unknown",
      suggestedNextAction: "Review manually",
      requiresApproval: false,
    };
  }
}
