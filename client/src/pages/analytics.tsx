import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  LineChart,
  Line
} from "recharts";
import { 
  TrendingUp, 
  Users, 
  CheckCircle, 
  Clock, 
  DollarSign,
  Calendar,
  Target,
  AlertTriangle
} from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import { useAuth } from "@/lib/auth";

export default function Analytics() {
  const { user } = useAuth();

  const { data: weddings } = useQuery({
    queryKey: ["/api/weddings"],
  }) as { data: any[] };

  const wedding = weddings?.[0];

  const { data: tasks = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding?.id}/tasks`],
    enabled: !!wedding,
  }) as { data: any[] };

  const { data: guests = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding?.id}/guests`],
    enabled: !!wedding,
  }) as { data: any[] };

  if (!wedding) {
    return <div>Loading...</div>;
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

  // Timeline Progress
  const timelineData = [
    { week: 'Week 1', planned: 15, completed: 12 },
    { week: 'Week 2', planned: 20, completed: 18 },
    { week: 'Week 3', planned: 25, completed: 22 },
    { week: 'Week 4', planned: 18, completed: 15 },
    { week: 'Current', planned: 22, completed: 8 }
  ];

  // Key Metrics
  const metrics = [
    {
      title: 'Task Completion Rate',
      value: `${Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100)}%`,
      change: '+5%',
      trend: 'up',
      icon: CheckCircle,
      color: 'text-green-600'
    },
    {
      title: 'RSVP Response Rate',
      value: `${Math.round(((guests.filter(g => g.rsvpStatus !== 'pending').length) / guests.length) * 100)}%`,
      change: '+12%',
      trend: 'up',
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Days Until Wedding',
      value: Math.ceil((new Date(wedding.startDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
      change: '-7',
      trend: 'down',
      icon: Calendar,
      color: 'text-purple-600'
    },
    {
      title: 'Budget Utilization',
      value: '67%',
      change: '+8%',
      trend: 'up',
      icon: DollarSign,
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
            <div className="flex items-center space-x-4">
              <Button variant="outline">
                Export Report
              </Button>
              <Button className="bg-purple-600 text-white hover:bg-purple-700">
                Generate Insights
              </Button>
            </div>
          </div>
        </header>

        <main className="p-8">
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
                        <span className={`text-sm ${metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                          {metric.change}
                        </span>
                        <span className="text-xs text-gray-500 ml-1">vs last week</span>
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
                <ResponsiveContainer width="100%" height={300}>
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
                </ResponsiveContainer>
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
                <ResponsiveContainer width="100%" height={300}>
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
                </ResponsiveContainer>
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

            {/* Timeline Progress */}
            <Card className="border-blush-200">
              <CardHeader>
                <CardTitle className="text-lg font-serif font-semibold text-gray-800">
                  Weekly Progress Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="planned" stroke="#8884d8" name="Planned" />
                    <Line type="monotone" dataKey="completed" stroke="#82ca9d" name="Completed" />
                  </LineChart>
                </ResponsiveContainer>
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
                    <span className="text-sm text-green-800">Task completion rate improved by 15%</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-800">Guest response rate above target</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-800">On track for timeline milestones</span>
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
                    <span className="text-sm text-yellow-800">5 high-priority tasks due this week</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">Follow up with 23 pending RSVPs</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">Review budget allocation for catering</span>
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