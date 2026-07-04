import Anthropic from "@anthropic-ai/sdk";
import { AgentRole, AgentResult } from "./types";
import { validateBeforeExecution } from "./validationGate";

const client = new Anthropic();

export interface AgentConfig {
  role: AgentRole;
  systemPrompt: string;
  /** Use haiku for fast/cheap ops, sonnet for complex reasoning */
  model?: "claude-haiku-4-5-20251001" | "claude-sonnet-5";
}

export async function runAgent(
  config: AgentConfig,
  userMessage: string,
  context?: Record<string, unknown>
): Promise<AgentResult> {
  const model = config.model ?? "claude-sonnet-5";

  const contextBlock = context
    ? `\n\n<context>\n${JSON.stringify(context, null, 2)}\n</context>`
    : "";

  const response = await client.messages.create({
    model,
    max_tokens: 2048,
    system: config.systemPrompt,
    messages: [{ role: "user", content: userMessage + contextBlock }],
  });

  const output =
    response.content[0].type === "text" ? response.content[0].text : "";

  const validation = validateBeforeExecution(output);

  return {
    role: config.role,
    output,
    requiresApproval: !validation.approved,
    approvalReason: validation.reason,
  };
}
