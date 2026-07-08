export type CanonicalRole =
  | "admin"
  | "partner"
  | "wedding_planner_executive"
  | "client"
  | "vendor";

export type LegacyRole =
  | "super_admin"
  | "planner"
  | "decor_lead"
  | "hospitality"
  | "finance"
  | "read_only"
  | "viewer";

export type AppRole = CanonicalRole | LegacyRole;

type PermissionUser = {
  role: string;
  assignedEvents?: string[] | null;
  permissions?: unknown;
};

export interface RolePermissions {
  canViewDashboard: boolean;
  canViewLeads: boolean;
  canEditLeads: boolean;
  canViewPnL: boolean;
  canEditPnL: boolean;
  canViewAllEvents: boolean;
  canEditEvents: boolean;
  canViewGuests: boolean;
  canEditGuests: boolean;
  canViewVendors: boolean;
  canEditVendors: boolean;
  canViewTasks: boolean;
  canEditTasks: boolean;
  canViewAnalytics: boolean;
  canManageUsers: boolean;
  canAccessAdmin: boolean;
  canViewAgentActions: boolean;
  canApproveAgentActions: boolean;
  canExecuteAgentActions: boolean;
}

const allPermissions: RolePermissions = {
  canViewDashboard: true,
  canViewLeads: true,
  canEditLeads: true,
  canViewPnL: true,
  canEditPnL: true,
  canViewAllEvents: true,
  canEditEvents: true,
  canViewGuests: true,
  canEditGuests: true,
  canViewVendors: true,
  canEditVendors: true,
  canViewTasks: true,
  canEditTasks: true,
  canViewAnalytics: true,
  canManageUsers: true,
  canAccessAdmin: true,
  canViewAgentActions: true,
  canApproveAgentActions: true,
  canExecuteAgentActions: true,
};

const clientPermissions: RolePermissions = {
  ...allPermissions,
  canViewLeads: false,
  canEditLeads: false,
  canViewPnL: false,
  canEditPnL: false,
  canEditEvents: false,
  canEditGuests: false,
  canEditVendors: false,
  canEditTasks: false,
  canViewAnalytics: false,
  canManageUsers: false,
  canAccessAdmin: false,
  canViewAgentActions: false,
  canApproveAgentActions: false,
  canExecuteAgentActions: false,
};

export const rolePermissions: Record<CanonicalRole, RolePermissions> = {
  admin: allPermissions,
  partner: {
    ...allPermissions,
    canViewPnL: false,
    canEditPnL: false,
    canViewAnalytics: false,
    canManageUsers: false,
    canAccessAdmin: false,
    canViewAgentActions: true,
    canApproveAgentActions: true,
    canExecuteAgentActions: true,
  },
  wedding_planner_executive: {
    ...allPermissions,
    canViewPnL: false,
    canEditPnL: false,
    canViewAnalytics: false,
    canManageUsers: false,
    canAccessAdmin: false,
    canViewAgentActions: true,
    canApproveAgentActions: false,
    canExecuteAgentActions: false,
  },
  client: clientPermissions,
  vendor: {
    ...allPermissions,
    canViewDashboard: false,
    canViewLeads: false,
    canEditLeads: false,
    canViewPnL: false,
    canEditPnL: false,
    canEditEvents: false,
    canViewGuests: false,
    canEditGuests: false,
    canViewVendors: false,
    canEditVendors: false,
    canViewAnalytics: false,
    canManageUsers: false,
    canAccessAdmin: false,
    canViewAgentActions: false,
    canApproveAgentActions: false,
    canExecuteAgentActions: false,
  },
};

export function normalizeRole(role: string | undefined): CanonicalRole {
  if (role === "super_admin") return "admin";
  if (role === "finance") return "wedding_planner_executive";
  if (role === "planner" || role === "decor_lead" || role === "hospitality") return "wedding_planner_executive";
  if (role === "read_only" || role === "viewer") return "client";
  if (role && role in rolePermissions) return role as CanonicalRole;
  return "client";
}

export function getUserPermissions(user: PermissionUser): RolePermissions {
  const basePermissions = rolePermissions[normalizeRole(user.role)];
  if (user.permissions) {
    return { ...basePermissions, ...(user.permissions as Partial<RolePermissions>) };
  }
  return basePermissions;
}

export function hasPermission(user: PermissionUser, permission: keyof RolePermissions): boolean {
  return getUserPermissions(user)[permission];
}

export function canAccessEvent(user: PermissionUser, eventId: string): boolean {
  if (["admin", "partner", "wedding_planner_executive"].includes(normalizeRole(user.role))) return true;
  if (getUserPermissions(user).canViewAllEvents) return true;
  return Boolean(user.assignedEvents?.includes(eventId));
}

export function getAccessibleEventIds(user: PermissionUser): string[] {
  if (["admin", "partner", "wedding_planner_executive"].includes(normalizeRole(user.role)) || getUserPermissions(user).canViewAllEvents) {
    return [];
  }
  return user.assignedEvents || [];
}
