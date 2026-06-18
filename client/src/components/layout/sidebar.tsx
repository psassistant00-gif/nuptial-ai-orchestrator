import {
  Home,
  Calendar,
  Users,
  Handshake,
  CheckSquare,
  MessageCircle,
  BarChart3,
  User,
  Target,
  DollarSign,
  Shield,
  Eye,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { useLocation, Link } from "wouter";
import { hasPermission, normalizeRole } from "@/lib/permissions";
import { featureFlags } from "@/lib/featureFlags";

export default function Sidebar() {
  const { user } = useAuth();
  const [location]= useLocation();
  const role = normalizeRole(user?.role);

  const navigationItems = [
    { 
      icon: Home, 
      label: "Dashboard", 
      path: "/", 
      permission: "canViewDashboard",
      roles: ["admin", "partner", "wedding_planner_executive"]
    },
    { 
      icon: Target, 
      label: "Workspace", 
      path: "/workspace", 
      permission: "canViewDashboard",
      roles: ["admin", "partner", "wedding_planner_executive"]
    },
    {
      icon: Target,
      label: "Leads Pipeline",
      path: "/leads",
      permission: "canViewLeads",
      roles: ["admin"],
      badge: role === "admin" ? "Admin" : undefined
    },
    {
      icon: Sparkles,
      label: "Strategy Sessions",
      path: "/consultation-funnel",
      permission: "canViewLeads",
      roles: ["admin"],
    },
    { 
      icon: DollarSign, 
      label: "P&L Dashboard", 
      path: "/admin-pl", 
      permission: "canViewPnL",
      roles: ["admin"]
    },
    { 
      icon: Calendar, 
      label: "Onboarding", 
      path: "/onboarding", 
      permission: "canAccessAdmin",
      roles: ["admin"]
    },
    { 
      icon: Calendar, 
      label: "Admin Panel", 
      path: "/admin", 
      permission: "canAccessAdmin",
      roles: ["admin"]
    },
    { 
      icon: BarChart3, 
      label: "Analytics", 
      path: "/analytics", 
      permission: "canViewAnalytics",
      roles: ["admin"]
    },
    { 
      icon: Users, 
      label: "Guest Management", 
      path: "/guests", 
      permission: "canViewGuests",
      roles: ["admin", "partner", "wedding_planner_executive"],
      disabled: false 
    },
    { 
      icon: Handshake, 
      label: "Vendor Directory", 
      path: "/vendors", 
      permission: "canViewVendors",
      roles: ["admin", "partner", "wedding_planner_executive"],
      disabled: false 
    },
    { 
      icon: CheckSquare, 
      label: "Task Management", 
      path: "/tasks", 
      permission: "canViewTasks",
      roles: ["admin", "partner", "wedding_planner_executive"],
      disabled: false 
    },
    { 
      icon: MessageCircle, 
      label: "Daily Summary", 
      path: "/daily-summary", 
      permission: "canViewDashboard",
      roles: ["admin", "partner", "wedding_planner_executive"],
      disabled: false 
    },
    { 
      icon: Shield, 
      label: "Security Center", 
      path: "/admin/security", 
      permission: "canAccessAdmin",
      roles: ["admin"],
      disabled: false,
      badge: "SECURE"
    },
    { 
      icon: MessageCircle, 
      label: "Telegram Setup", 
      path: "/telegram-setup", 
      permission: "canAccessAdmin",
      roles: ["admin"],
      disabled: false,
      badge: "BOT",
      feature: "labs"
    },
  ];

  const filteredNavigationItems = navigationItems.filter(item => {
    if (!user) return false;
    
    // Check role access
    if (!item.roles.includes(role)) return false;
    
    // Check specific permission
    if (item.permission && !hasPermission(user, item.permission as any)) return false;
    if ((item as any).feature === "labs" && !featureFlags.labs) return false;
    if ((item as any).feature === "legacy" && !featureFlags.legacy) return false;
    
    return true;
  });

  return (
    <div className="w-64 bg-white shadow-lg border-r border-blush-200">
      <div className="p-6 border-b border-blush-200">
        <h1 className="text-2xl font-serif font-bold text-gray-800">PSPL</h1>
        <p className="text-sm text-gray-500 mt-1">Orchestrator</p>
      </div>
      
      <div className="p-4 border-b border-blush-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-rose-200 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <p className="font-medium text-gray-800">{user?.name}</p>
            <div className="flex items-center space-x-2">
              <p className="text-xs text-gray-500 capitalize">{role.replaceAll("_", " ")}</p>
              {role === "admin" && (
                <Badge variant="outline" className="text-xs px-1 py-0">
                  <Shield className="w-3 h-3 mr-1" />
                  Full Access
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <nav className="mt-6">
        <ul className="space-y-2 px-4">
          {filteredNavigationItems.map((item) => {
            const isActive = location === item.path;
            const isDisabled = item.disabled;
            
            if (item.path === "#" || isDisabled) {
              return (
                <li key={item.label}>
                  <button
                    disabled
                    className="flex items-center space-x-3 px-3 py-2 w-full text-left rounded-lg text-gray-400 cursor-not-allowed opacity-50"
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            }
            
            return (
              <li key={item.label}>
                <Link href={item.path}>
                  <span className={`flex items-center space-x-3 px-3 py-2 w-full text-left rounded-lg transition-colors no-underline ${
                    isActive
                      ? "bg-blush-100 text-gray-800 font-medium"
                      : "text-gray-600 hover:bg-blush-50 hover:text-gray-800"
                  }`}>
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <Badge variant="outline" className="ml-auto text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>


    </div>
  );
}
