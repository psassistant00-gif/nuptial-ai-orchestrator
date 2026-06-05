import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import CalendarView from "@/components/dashboard/calendar-view";
import BudgetTracker from "@/components/dashboard/budget-tracker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3,
  TrendingUp,
  Users,
  Calendar,
  CheckSquare,
  MessageCircle,
  AlertTriangle,
  Clock
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import type { Wedding } from "@shared/schema";

function formatDate(value?: string | null) {
  if (!value) return "No date set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "No date set" : date.toLocaleDateString();
}

function daysUntil(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Math.ceil((date.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
}

export default function AdminPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedWeddingId, setSelectedWeddingId] = useState<number | undefined>(undefined);

  const { data: weddings = [] } = useQuery<Wedding[]>({
    queryKey: ["/api/weddings"],
  });

  const weddingList = Array.isArray(weddings) ? weddings : [];
  const wedding = weddingList.find((w) => w.id === selectedWeddingId) ?? weddingList[0];

  const { data: rawGuests = [] } = useQuery<any[]>({
    queryKey: ["/api/weddings", wedding?.id, "guests"],
    queryFn: () => apiRequest(`/api/weddings/${wedding?.id}/guests`),
    enabled: Boolean(wedding?.id),
  });

  const { data: rawVendors = [] } = useQuery<any[]>({
    queryKey: ["/api/weddings", wedding?.id, "vendors"],
    queryFn: () => apiRequest(`/api/weddings/${wedding?.id}/vendors`),
    enabled: Boolean(wedding?.id),
  });

  const { data: rawTasks = [] } = useQuery<any[]>({
    queryKey: ["/api/weddings", wedding?.id, "tasks"],
    queryFn: () => apiRequest(`/api/weddings/${wedding?.id}/tasks`),
    enabled: Boolean(wedding?.id),
  });

  const { data: rawEvents = [] } = useQuery<any[]>({
    queryKey: ["/api/weddings", wedding?.id, "events"],
    queryFn: () => apiRequest(`/api/weddings/${wedding?.id}/events`),
    enabled: Boolean(wedding?.id),
  });

  if (!wedding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-semibold text-gray-800 mb-4">
            No Wedding Found
          </h2>
          <p className="text-gray-600">Please create a wedding to access admin panel.</p>
        </div>
      </div>
    );
  }

  // Calculate stats
  const guests = Array.isArray(rawGuests) ? rawGuests : [];
  const vendors = Array.isArray(rawVendors) ? rawVendors : [];
  const tasks = Array.isArray(rawTasks) ? rawTasks : [];
  const events = Array.isArray(rawEvents) ? rawEvents : [];
  const confirmedGuests = guests.filter(g => g.rsvpStatus === "confirmed").length;
  const openTasks = tasks.filter(t => !["completed", "cancelled", "archived", "deleted"].includes(t.status));
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const pendingTasks = openTasks.length;
  const confirmedVendors = vendors.filter(v => v.status === "confirmed").length;
  const pendingVendors = vendors.filter(v => v.status && v.status !== "confirmed").length;
  const upcomingEvents = events.filter(e => e.status === "planned").length;
  const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const weddingCountdown = daysUntil(wedding.startDate);
  const guestResponsesPending = guests.filter(g => g.rsvpStatus !== "confirmed").length;
  const urgentAlerts = [
    ...openTasks
      .filter((task) => task.priority === "urgent" || task.priority === "high" || task.dueDate)
      .map((task) => ({
        id: `task-${task.id}`,
        title: task.title,
        description: task.description || "Open task requires follow-up",
        priority: task.priority || "medium",
        time: task.dueDate ? `Due: ${formatDate(task.dueDate)}` : "No due date set",
      })),
    ...vendors
      .filter((vendor) => vendor.status && vendor.status !== "confirmed")
      .map((vendor) => ({
        id: `vendor-${vendor.id}`,
        title: `${vendor.name || "Vendor"} status pending`,
        description: vendor.category || "Vendor record needs review",
        priority: "medium",
        time: `Status: ${vendor.status}`,
      })),
    ...(guestResponsesPending > 0
      ? [{
          id: "guest-rsvp-pending",
          title: "Guest RSVPs pending",
          description: `${guestResponsesPending} guest records are not confirmed`,
          priority: "medium",
          time: "Review guest list",
        }]
      : []),
  ].slice(0, 5);

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "calendar", label: "Calendar", icon: Calendar },
    { id: "budget", label: "Budget", icon: TrendingUp },
  ];

  const overviewStats = [
    {
      title: "Confirmed Guests",
      value: `${confirmedGuests}/${guests.length}`,
      icon: Users,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      change: guests.length > 0 ? `${guestResponsesPending} pending RSVP` : "No guest records yet",
      changeColor: guestResponsesPending > 0 ? "text-amber-600" : "text-gray-500"
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      icon: CheckSquare,
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
      change: `${completedTasks}/${tasks.length} completed`,
      changeColor: pendingTasks > 0 ? "text-amber-600" : "text-gray-500"
    },
    {
      title: "Confirmed Vendors",
      value: `${confirmedVendors}/${vendors.length}`,
      icon: MessageCircle,
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      change: vendors.length > 0 ? `${pendingVendors} pending` : "No vendor records yet",
      changeColor: pendingVendors > 0 ? "text-amber-600" : "text-gray-500"
    },
    {
      title: "Events Planned",
      value: `${upcomingEvents}/${events.length}`,
      icon: Calendar,
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
      change: events.length > 0 ? `${events.length} event records` : "No event records yet",
      changeColor: "text-gray-500"
    }
  ];

  return (
    <div className="flex h-screen bg-blush-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b border-blush-200 px-8 py-4">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h2 className="text-2xl font-serif font-semibold text-gray-800">
                Admin Panel
              </h2>
              <p className="text-gray-600 mt-1">
                Project overview and management dashboard
              </p>
            </div>
            <div className="flex items-center gap-3">
              {weddingList.length > 1 && (
                <Select
                  value={String(wedding?.id ?? "")}
                  onValueChange={(val) => setSelectedWeddingId(Number(val))}
                >
                  <SelectTrigger className="w-56 text-sm">
                    <SelectValue placeholder="Select wedding" />
                  </SelectTrigger>
                  <SelectContent>
                    {weddingList.map((w) => (
                      <SelectItem key={w.id} value={String(w.id)}>
                        {w.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Badge className="bg-green-100 text-green-700">
                {user?.role?.toUpperCase()}
              </Badge>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Tab Navigation */}
          <div className="mb-8">
            <div className="border-b border-blush-200">
              <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm
                      ${activeTab === tab.id
                        ? 'border-rose-300 text-rose-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {overviewStats.map((stat) => (
                  <Card key={stat.title} className="border-blush-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-500">{stat.title}</p>
                          <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                        </div>
                        <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                          <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                        </div>
                      </div>
                      <div className="mt-4 flex items-center text-sm">
                        <span className={stat.changeColor}>{stat.change}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Alerts and Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Urgent Alerts */}
                <Card className="border-blush-200">
                  <CardHeader>
                    <CardTitle className="text-lg font-serif font-semibold text-gray-800 flex items-center">
                      <AlertTriangle className="w-5 h-5 mr-2 text-amber-600" />
                      Urgent Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {urgentAlerts.length === 0 && (
                        <p className="text-sm text-gray-500">No real urgent records found for this wedding.</p>
                      )}
                      {urgentAlerts.map((alert) => (
                        <div key={alert.id} className="flex items-start space-x-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                            alert.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            !
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-800">{alert.title}</h4>
                            <p className="text-sm text-gray-600">{alert.description}</p>
                            <div className="flex items-center mt-2 text-xs text-gray-500">
                              <Clock className="w-3 h-3 mr-1" />
                              {alert.time}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Project Status */}
                <Card className="border-blush-200">
                  <CardHeader>
                    <CardTitle className="text-lg font-serif font-semibold text-gray-800">
                      Project Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Overall Progress */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                          <span className="text-sm text-gray-600">{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div className="bg-green-500 h-3 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>

                      {/* Wedding Timeline */}
                      <div>
                        <h4 className="font-medium text-gray-700 mb-3">Wedding Timeline</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Days until wedding:</span>
                            <span className="font-medium text-gray-800">
                              {weddingCountdown === null ? "No date set" : `${weddingCountdown} days`}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Venue:</span>
                            <span className="font-medium text-gray-800">{wedding.venue}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Expected Guests:</span>
                            <span className="font-medium text-gray-800">{wedding.totalGuests || guests.length || "Not set"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "calendar" && (
            <CalendarView wedding={wedding} />
          )}

          {activeTab === "budget" && (
            <div className="max-w-4xl">
              <BudgetTracker wedding={wedding} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
