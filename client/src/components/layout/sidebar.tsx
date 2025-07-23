import { 
  Home, 
  Calendar, 
  Users, 
  Handshake, 
  CheckSquare, 
  MessageCircle,
  BarChart3,
  LogOut,
  User,
  Target,
  DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useLocation, Link } from "wouter";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const navigationItems = [
    { icon: Home, label: "Dashboard", path: "/" },
    { icon: Target, label: "Leads Pipeline", path: "/leads" },
    { icon: DollarSign, label: "P&L Dashboard", path: "/admin-pl" },
    { icon: Calendar, label: "Admin Panel", path: "/admin" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
    { icon: Users, label: "Guest List", path: "#", disabled: true },
    { icon: Handshake, label: "Vendors", path: "#", disabled: true },
    { icon: CheckSquare, label: "Tasks", path: "#", disabled: true },
    { icon: MessageCircle, label: "Telegram", path: "#", disabled: true },
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-blush-200">
      <div className="p-6 border-b border-blush-200">
        <h1 className="text-2xl font-serif font-bold text-gray-800">Nuptial AI</h1>
        <p className="text-sm text-gray-500 mt-1">Orchestrator</p>
      </div>
      
      <div className="p-4 border-b border-blush-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-rose-200 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <p className="font-medium text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      <nav className="mt-6">
        <ul className="space-y-2 px-4">
          {navigationItems.map((item) => {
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
                  <a className={`flex items-center space-x-3 px-3 py-2 w-full text-left rounded-lg transition-colors no-underline ${
                    isActive
                      ? "bg-blush-100 text-gray-800 font-medium"
                      : "text-gray-600 hover:bg-blush-50 hover:text-gray-800"
                  }`}>
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="absolute bottom-4 left-4 right-4">
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full flex items-center space-x-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </Button>
      </div>
    </div>
  );
}
