import { runAgent } from "../agents/baseAgent";

export interface DailyBriefInput {
  date: string;
  pendingPayments: Array<{ client: string; amount: number; dueDate: string }>;
  hotLeads: Array<{ name: string; status: string; lastContact: string }>;
  upcomingTasks: Array<{ title: string; dueDate: string; priority: string }>;
  activeWeddings: Array<{ client: string; weddingDate: string; stage: string }>;
  revenueThisMonth?: number;
  revenueTarget?: number;
}

const SYSTEM_PROMPT = `You are the CEO Agent producing Pankhury's daily 8 AM brief for PSPL.

Format: Sharp, scannable, executive. Use sections with emoji headers.
Max length: 800 words.
Priority order: 🔴 Urgent → 🟡 Today → 📊 Revenue → 💡 Insight

Never pad. Every line must earn its place.`;

export async function generateDailyBrief(input: DailyBriefInput): Promise<string> {
  const message = `Generate today's PSPL morning brief.

Date: ${input.date}

PENDING PAYMENTS:
${input.pendingPayments.map((p) => `- ${p.client}: ₹${p.amount.toLocaleString("en-IN")} due ${p.dueDate}`).join("\n") || "None"}

HOT LEADS:
${input.hotLeads.map((l) => `- ${l.name} | ${l.status} | Last contact: ${l.lastContact}`).join("\n") || "None"}

TODAY'S TASKS:
${input.upcomingTasks.map((t) => `- [${t.priority}] ${t.title} — due ${t.dueDate}`).join("\n") || "None"}

ACTIVE WEDDINGS:
${input.activeWeddings.map((w) => `- ${w.client} | ${w.weddingDate} | Stage: ${w.stage}`).join("\n") || "None"}

REVENUE:
This month: ₹${(input.revenueThisMonth ?? 0).toLocaleString("en-IN")}
Target: ₹${(input.revenueTarget ?? 0).toLocaleString("en-IN")}`;

  const result = await runAgent(
    { role: "ceo", systemPrompt: SYSTEM_PROMPT, model: "claude-sonnet-5" },
    message
  );

  return result.output;
}
