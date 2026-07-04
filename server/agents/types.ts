export type AgentRole =
  | "ceo"
  | "sales"
  | "weddingDirector"
  | "operations"
  | "content"
  | "finance";

export interface AgentTask {
  role: AgentRole;
  input: string;
  context?: Record<string, unknown>;
  /** If true, the result must be shown to a human before any action is taken */
  requiresApproval?: boolean;
}

export interface AgentResult {
  role: AgentRole;
  output: string;
  requiresApproval: boolean;
  approvalReason?: string;
  metadata?: Record<string, unknown>;
}

/** Categories that always require human approval before execution */
export const HIGH_RISK_CATEGORIES = [
  "payment",
  "invoice",
  "contract",
  "proposal",
  "publish",
  "timeline",
  "legal",
  "budget_approval",
  "client_message",
  "whatsapp_send",
] as const;

export type HighRiskCategory = (typeof HIGH_RISK_CATEGORIES)[number];
