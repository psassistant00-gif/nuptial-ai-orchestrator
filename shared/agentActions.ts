export type AgentActionLevel =
  | 'view_only'       // Can only read/observe
  | 'draft_only'      // Can prepare but not submit
  | 'suggest'         // Proposes next step, human decides
  | 'execute_approval' // Queues action, human must approve before it runs
  | 'auto_execute'    // Runs immediately if low-risk criteria met

export interface AgentAction {
  id: string            // uuid
  name: string          // e.g. "send_guest_reminder"
  description: string
  level: AgentActionLevel
  riskScore: number     // 0-10, computed or set manually
  entityType: string    // "guest" | "vendor" | "task" | "lead" | etc.
  entityId: string
  weddingId?: number
  payload: Record<string, unknown>  // the data/params for the action
  status: 'pending' | 'approved' | 'rejected' | 'executed' | 'draft'
  createdBy: number     // user id
  approvedBy?: number
  executedAt?: Date
  createdAt: Date
}

// Maps each role to the max action level it can initiate
export const roleActionLevelMap: Record<string, AgentActionLevel> = {
  admin: 'auto_execute',
  partner: 'execute_approval',
  wedding_planner_executive: 'suggest',
  client: 'draft_only',
  vendor: 'view_only',
}

// Risk thresholds for auto-execute
export const AUTO_EXECUTE_MAX_RISK = 3  // only risk <= 3 can auto-execute

// Level ordering for permission checks
const levelOrder: AgentActionLevel[] = [
  'view_only',
  'draft_only',
  'suggest',
  'execute_approval',
  'auto_execute',
]

export function isLevelAllowed(userLevel: AgentActionLevel, requestedLevel: AgentActionLevel): boolean {
  return levelOrder.indexOf(requestedLevel) <= levelOrder.indexOf(userLevel)
}
