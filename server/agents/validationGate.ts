import { HIGH_RISK_CATEGORIES, HighRiskCategory } from "./types";

interface ValidationResult {
  approved: boolean;
  reason?: string;
  category?: HighRiskCategory;
}

const HIGH_RISK_KEYWORDS: Record<HighRiskCategory, string[]> = {
  payment: ["pay", "payment", "transfer", "razorpay", "upi", "bank"],
  invoice: ["invoice", "bill", "receipt"],
  contract: ["contract", "agreement", "sign", "nda"],
  proposal: ["proposal", "quote", "send to client"],
  publish: ["post", "publish", "instagram", "upload", "go live"],
  timeline: ["timeline", "schedule", "wedding day", "run of show"],
  legal: ["legal", "lawyer", "court", "clause"],
  budget_approval: ["approve budget", "budget approved", "confirm spend"],
  client_message: ["message client", "reply to client", "whatsapp client"],
  whatsapp_send: ["whatsapp send", "send whatsapp", "wa.me"],
};

/**
 * Checks if a task output touches a high-risk category.
 * Returns approved=false when human review is required.
 */
export function validateBeforeExecution(
  taskDescription: string
): ValidationResult {
  const lower = taskDescription.toLowerCase();

  for (const category of HIGH_RISK_CATEGORIES) {
    const keywords = HIGH_RISK_KEYWORDS[category];
    if (keywords.some((kw) => lower.includes(kw))) {
      return {
        approved: false,
        category,
        reason: `Action touches "${category}" — requires Pankhury approval before execution.`,
      };
    }
  }

  return { approved: true };
}

/** Wraps any async action behind the validation gate. Throws if approval needed. */
export async function gatedExecution<T>(
  taskDescription: string,
  action: () => Promise<T>
): Promise<T> {
  const check = validateBeforeExecution(taskDescription);
  if (!check.approved) {
    throw new ValidationGateError(check.reason!, check.category!);
  }
  return action();
}

export class ValidationGateError extends Error {
  constructor(
    reason: string,
    public readonly category: HighRiskCategory
  ) {
    super(reason);
    this.name = "ValidationGateError";
  }
}
