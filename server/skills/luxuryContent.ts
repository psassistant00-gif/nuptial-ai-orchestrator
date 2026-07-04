import { runAgent } from "../agents/baseAgent";

export interface ContentBriefInput {
  topic: string;
  contentType: "caption" | "hook" | "thread" | "story";
  context?: string; // real story, moment, or detail to draw from
  avoid?: string[]; // phrases or tones to avoid
}

export interface ContentOutput {
  primary: string;
  alternatives: string[];
  requiresApproval: true;
  notes?: string;
}

const SYSTEM_PROMPT = `You are the Content Agent for Pankhury Srivastava, founder of PS Premier Luxury.

PS voice:
- Warm intelligence — she knows her craft deeply and speaks from lived experience
- Specific > general (a real moment beats an abstract claim)
- Luxury philosophy — restraint, taste, intimacy
- Never preachy, never corporate
- No filler: "in today's world", "dive into", "tapestry", "testament to", "seamless"

For captions: Hook (1 line) → Story/Insight (3–5 lines) → Closing thought (1 line) → Optional soft CTA
For hooks: 3–5 options ranked by strength
For threads: 5–7 tweets, each self-contained

Always produce:
1. Primary version
2. Two alternatives with different angles

Flag all outputs as requiring Pankhury approval — never auto-publish.`;

export async function generateLuxuryContent(
  input: ContentBriefInput
): Promise<ContentOutput> {
  const avoidList = input.avoid?.length
    ? `\nAvoid: ${input.avoid.join(", ")}`
    : "";

  const message = `Create ${input.contentType} content for PS.

Topic: ${input.topic}
${input.context ? `Context/Story: ${input.context}` : ""}${avoidList}

Produce: primary version + 2 alternatives.`;

  const result = await runAgent(
    { role: "content", systemPrompt: SYSTEM_PROMPT, model: "claude-sonnet-5" },
    message
  );

  // Try to parse structured output; fall back to raw text as primary
  const lines = result.output.split("\n\n").filter(Boolean);
  const [primary = result.output, ...rest] = lines;

  return {
    primary,
    alternatives: rest.slice(0, 2),
    requiresApproval: true,
    notes: "Pankhury must approve voice and facts before publishing.",
  };
}
