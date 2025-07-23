import type { User } from "@shared/schema";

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
}

export const rolePermissions: Record<string, RolePermissions> = {
  admin: {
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
  },
  planner: {
    canViewDashboard: true,
    canViewLeads: true,
    canEditLeads: true,
    canViewPnL: false,
    canEditPnL: false,
    canViewAllEvents: false, // Only assigned events
    canEditEvents: true,
    canViewGuests: true,
    canEditGuests: true,
    canViewVendors: true,
    canEditVendors: true,
    canViewTasks: true,
    canEditTasks: true,
    canViewAnalytics: false,
    canManageUsers: false,
    canAccessAdmin: false,
  },
  finance: {
    canViewDashboard: true,
    canViewLeads: true,
    canEditLeads: false,
    canViewPnL: true,
    canEditPnL: true,
    canViewAllEvents: true,
    canEditEvents: false,
    canViewGuests: false,
    canEditGuests: false,
    canViewVendors: true,
    canEditVendors: false,
    canViewTasks: false,
    canEditTasks: false,
    canViewAnalytics: true,
    canManageUsers: false,
    canAccessAdmin: false,
  },
  viewer: {
    canViewDashboard: true,
    canViewLeads: true,
    canEditLeads: false,
    canViewPnL: false,
    canEditPnL: false,
    canViewAllEvents: false, // Only assigned events
    canEditEvents: false,
    canViewGuests: true,
    canEditGuests: false,
    canViewVendors: true,
    canEditVendors: false,
    canViewTasks: true,
    canEditTasks: false,
    canViewAnalytics: false,
    canManageUsers: false,
    canAccessAdmin: false,
  },
  client: {
    canViewDashboard: true,
    canViewLeads: false,
    canEditLeads: false,
    canViewPnL: false,
    canEditPnL: false,
    canViewAllEvents: false, // Only their own events
    canEditEvents: false,
    canViewGuests: true,
    canEditGuests: false,
    canViewVendors: true,
    canEditVendors: false,
    canViewTasks: true,
    canEditTasks: false,
    canViewAnalytics: false,
    canManageUsers: false,
    canAccessAdmin: false,
  },
  vendor: {
    canViewDashboard: false,
    canViewLeads: false,
    canEditLeads: false,
    canViewPnL: false,
    canEditPnL: false,
    canViewAllEvents: false, // Only assigned events
    canEditEvents: false,
    canViewGuests: false,
    canEditGuests: false,
    canViewVendors: false,
    canEditVendors: false,
    canViewTasks: true,
    canEditTasks: true, // Only their assigned tasks
    canViewAnalytics: false,
    canManageUsers: false,
    canAccessAdmin: false,
  },
};

export function getUserPermissions(user: User): RolePermissions {
  const basePermissions = rolePermissions[user.role] || rolePermissions.viewer;
  
  // Merge with custom permissions if they exist
  if (user.permissions) {
    return { ...basePermissions, ...(user.permissions as Partial<RolePermissions>) };
  }
  
  return basePermissions;
}

export function hasPermission(user: User, permission: keyof RolePermissions): boolean {
  const permissions = getUserPermissions(user);
  return permissions[permission];
}

export function canAccessEvent(user: User, eventId: string): boolean {
  // Admin can access all events
  if (user.role === 'admin') {
    return true;
  }
  
  // Check if user has access to all events
  const permissions = getUserPermissions(user);
  if (permissions.canViewAllEvents) {
    return true;
  }
  
  // Check if event is in user's assigned events
  if (user.assignedEvents && user.assignedEvents.includes(eventId)) {
    return true;
  }
  
  return false;
}

export function getAccessibleEventIds(user: User): string[] {
  if (user.role === 'admin' || getUserPermissions(user).canViewAllEvents) {
    return []; // Empty array means access to all events
  }
  
  return user.assignedEvents || [];
}