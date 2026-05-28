import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { 
  TrendingUp, 
  Users, 
  CheckCircle, 
  Clock, 
  DollarSign,
  Calendar,
  AlertTriangle
} from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import type { Guest, Task, Wedding } from "@shared/schema";
import { getSelectedWeddingId, setSelectedWeddingId as persistSelectedWeddingId } from "@/lib/weddingSelection";

export default function Analytics() {
  const [selectedWeddingId, setSelectedWeddingId] = useState(() => getSelectedWeddingId());
  const { data: weddings = [], isLoading: weddingsLoading, error: weddingsError } = useQuery<Wedding[]>({
    queryKey: ["/api/weddings"],
  });

  useEffect(() => {
    if (!selectedWeddingId && weddings.length > 0) {
      setSelectedWeddingId(String(weddings[0].id));
    }
  }, [selectedWeddingId, weddings]);

  useEffect(() => {
    if (selectedWeddingId) persistSelectedWeddingId(selectedWeddingId);
  }, [selectedWeddingId]);

  const wedding = weddings.find((item) => String(item.id) === selectedWeddingId);

  const { data: tasks = [], isLoading: tasksLoading, error: tasksError } = useQuery<Task[]>({
    queryKey: [`/api/weddings/${selectedWeddingId}/tasks`],
    enabled: !!selectedWeddingId,
  });

  const { data: guests = [], isLoading: guestsLoading, error: guestsError } = useQuery<Guest[]>({
    queryKey: [`/api/weddings/${selectedWeddingId}/guests`],
    enabled: !!selectedWeddingId,
  });

  const isLoading = weddingsLoading || tasksLoading || guestsLoading;
  const errors = [weddingsError, tasksError, guestsError].filter(Boolean);

  if (weddingsLoading) {
    return (
      <div className="flex h-screen bg-blush-50">
        <Sidebar />
        <div className="flex flex-1 items-center justify-center">
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!wedding) {
    return (
      <div className="flex h-screen bg-blush-50">
        <Sidebar />
        <div className="flex-1 overflow-auto">
          <header className="bg-white shadow-sm border-b border-blush-200 px-8 py-4">
            <h2 className="text-2xl font-serif font-semibold text-gray-800">Analytics Dashboard</h2>
            <p className="text-gray-600 mt-1">No wedding data available yet.</p>
          </header>
          <main className="p-8">
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-6">
                <p className="font-medium text-amber-900">Analytics will activate after the first real wedding is created.</p>
                <p className="mt-1 text-sm text-amber-800">No seeded or fake metrics are shown in production mode.</p>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  // Task Analytics
  const taskStatusData = [
    { name: 'Completed', value: tasks.filter(t => t.status === 'completed').length, color: '#10B981' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length, color: '#F59E0B' },
    { name: 'Pending', value: tasks.filter(t => t.status === 'pending').length, color: '#EF4444' }
  ];

  const taskPriorityData = [
    { name: 'High', count: tasks.filter(t => t.priority === 'high').length, color: '#EF4444' },
    { name: 'Medium', count: tasks.filter(t => t.priority === 'medium').length, color: '#F59E0B' },
    { name: 'Low', count: tasks.filter(t => t.priority === 'low').length, color: '#10B981' }
  ];

  // Guest Analytics
  const guestStatusData = [
    { name: 'Confirmed', value: guests.filter(g => g.rsvpStatus === 'confirmed').length, color: '#10B981' },
    { name: 'Pending', value: guests.filter(g => g.rsvpStatus === 'pending').length, color: '#F59E0B' },
    { name: 'Declined', value: guests.filter(g => g.rsvpStatus === 'declined').length, color: '#EF4444' }
  ];

  const hasTaskStatusData = taskStatusData.some((item) => item.value > 0);
  const hasGuestStatusData = guestStatusData.some((item) => item.value > 0);

  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const respondedGuests = guests.filter(g => g.rsvpStatus !== 'pending').length;
  const overdueTasks = tasks.filter(t => {
    if (!t.dueDate || t.status === 'completed') return false;
    return new Date(t.dueDate) < new Date();
  }).length;
  const highPriorityOpenTasks = tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;
  const pendingRsvps = guests.filter(g => g.rsvpStatus === 'pending').length;
  const taskCompletionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const rsvpResponseRate = guests.length > 0 ? Math.round((respondedGuests / guests.length) * 100) : 0;

  // Key Metrics
  const metrics = [
    {
      title: 'Task Completion Rate',
      value: `${taskCompletionRate}%`,
      helper: `${completedTasks}/${tasks.length} tasks completed`,
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      title: 'RSVP Response Rate',
      value: `${rsvpResponseRate}%`,
      helper: `${respondedGuests}/${guests.length} guests responded`,
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Days Until Wedding',
      value: Math.ceil((new Date(wedding.startDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
      helper: `${wedding.title}`,
      icon: Calendar,
      color: 'text-purple-600'
    },
    {
      title: 'Open Risk Items',
      value: overdueTasks + highPriorityOpenTasks + pendingRsvps,
      helper: `${overdueTasks} overdue, ${highPriorityOpenTasks} high priority, ${pendingRsvps} RSVP pending`,
      icon: AlertTriangle,
      color: 'text-orange-600'
    }
  ];

  return (
    <div className="flex h-screen bg-blush-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b border-blush-200 px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-serif font-semibold text-gray-800">
                Analytics Dashboard
              </h2>
              <p className="text-gray-600 mt-1">
                Wedding planning insights and progress tracking
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={selectedWeddingId} onValueChange={setSelectedWeddingId}>
                <SelectTrigger className="w-72 bg-white">
                  <SelectValue placeholder="Select a wedding" />
                </SelectTrigger>
                <SelectContent>
                  {weddings.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.title || `${item.brideName} & ${item.groomName}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        <main className="p-8">
          {errors.length > 0 && (
            <Card className="mb-6 border-red-200 bg-red-50">
              <CardContent className="p-4 text-red-800">
                <p className="font-medium">Some analytics data could not be loaded.</p>
                <p className="mt-1 text-sm">Check API health and database configuration before using analytics operationally.</p>
              </CardContent>
            </Card>
          )}

          {isLoading && (
            <Card className="mb-6 border-blush-200">
              <CardContent className="p-4 text-gray-600">Loading wedding metrics...</CardContent>
            </Card>
          )}

          {!isLoading && tasks.length === 0 && guests.length === 0 && (
            <Card className="mb-6 border-blush-200 bg-white">
              <CardContent className="p-4 text-gray-600">
                No guests or tasks yet for {wedding.title}. Analytics will populate from real operational activity.
              </CardContent>
            </Card>
          )}

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {metrics.map((metric) => (
              <Card key={metric.title} className="border-blush-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{metric.title}</p>
                      <p className="text-2xl font-bold text-gray-800 mt-1">{metric.value}</p>
                      <div className="flex items-center mt-2">
                        <span className="text-xs text-gray-500">{metric.helper}</span>
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center`}>
                      <metric.icon className={`w-6 h-6 ${metric.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Task Status Distribution */}
            <Card className="border-blush-200">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-gray-800">
                  Task Status Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {hasTaskStatusData ? <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={taskStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {taskStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer> : (
                  <div className="flex h-[300px] items-center justify-center text-sm text-gray-500">No task status data yet.</div>
                )}
              </CardContent>
            </Card>

            {/* Guest RSVP Status */}
            <Card className="border-blush-200">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-gray-800">
                  Guest RSVP Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                {hasGuestStatusData ? <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={guestStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {guestStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer> : (
                  <div className="flex h-[300px] items-center justify-center text-sm text-gray-500">No RSVP data yet.</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Task Priority Breakdown */}
            <Card className="border-blush-200">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-gray-800">
                  Task Priority Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={taskPriorityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Operational Risk Summary */}
            <Card className="border-blush-200">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-gray-800">
                  Operational Risk Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between rounded border border-blush-100 p-3">
                    <span className="text-sm text-gray-700">Overdue tasks</span>
                    <span className="font-semibold text-gray-900">{overdueTasks}</span>
                  </div>
                  <div className="flex justify-between rounded border border-blush-100 p-3">
                    <span className="text-sm text-gray-700">Open high-priority tasks</span>
                    <span className="font-semibold text-gray-900">{highPriorityOpenTasks}</span>
                  </div>
                  <div className="flex justify-between rounded border border-blush-100 p-3">
                    <span className="text-sm text-gray-700">Pending RSVPs</span>
                    <span className="font-semibold text-gray-900">{pendingRsvps}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Insights and Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Performance Insights */}
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-green-800 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Performance Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-800">{taskCompletionRate}% task completion from live task data</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-800">{rsvpResponseRate}% RSVP response from live guest data</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Items */}
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-yellow-800 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Action Required
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">{highPriorityOpenTasks} high-priority tasks remain open</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">Follow up with {pendingRsvps} pending RSVPs</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-blue-800">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button size="sm" className="w-full bg-blue-600 text-white hover:bg-blue-700">
                    Send RSVP Reminders
                  </Button>
                  <Button size="sm" variant="outline" className="w-full">
                    Generate Progress Report
                  </Button>
                  <Button size="sm" variant="outline" className="w-full">
                    Schedule Team Meeting
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
