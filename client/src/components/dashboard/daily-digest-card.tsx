import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CheckSquare, 
  IndianRupee, 
  AlertTriangle, 
  Clock,
  ArrowRight,
  TrendingUp
} from "lucide-react";
interface DailyDigestCardProps {
  leads: any[];
  pnlEntries: any[];
  tasks?: any[];
  userRole: string;
}

export default function DailyDigestCard({ leads, pnlEntries, tasks = [], userRole }: DailyDigestCardProps) {
  const today = new Date().toISOString().split('T')[0];

  const activeLeads = leads.filter((lead: any) => lead.status !== 'lost' && lead.currentStage !== 'Lost' && lead.currentStage !== 'Won');
  const leadsActionToday = activeLeads.filter((lead: any) => lead.nextFollowUpDate?.split('T')[0] === today);
  const overdueLeadFollowups = activeLeads.filter((lead: any) => lead.nextFollowUpDate && lead.nextFollowUpDate.split('T')[0] < today);
  const pendingLeadFollowups = activeLeads.filter((lead: any) =>
    lead.currentStage === 'Follow-Up' ||
    lead.nextFollowUpDate ||
    String(lead.notes || '').toLowerCase().includes('next action:')
  );

  const pendingTasks = tasks.filter((task: any) => !['completed', 'cancelled', 'archived', 'deleted'].includes(task.status));
  const overdueTasks = pendingTasks.filter((task: any) => task.dueDate && task.dueDate.split('T')[0] < today);
  const todayTasks = pendingTasks.filter((task: any) => task.dueDate?.split('T')[0] === today);
  const highPriorityTasks = pendingTasks.filter((task: any) => task.priority === 'high' || task.priority === 'urgent');
  const highValueMissingNextAction = activeLeads.filter((lead: any) => Number(lead.budgetEstimate || 0) >= 1000000 && !lead.nextFollowUpDate);

  const pipelineValue = activeLeads.reduce((sum: number, lead: any) => sum + Number(lead.budgetEstimate || 0), 0);

  // Finance alerts from P&L
  const totalRevenue = pnlEntries.reduce((sum: number, entry: any) => sum + (entry.revenue || 0), 0);
  const avgProfitMargin = pnlEntries.length > 0 ? 
    pnlEntries.reduce((sum: number, entry: any) => sum + (entry.profitMargin || 0), 0) / pnlEntries.length : 0;

  const financeAlerts = [
    ...(pnlEntries.length > 0 && avgProfitMargin < 0.2 ? [{
      type: 'low_margin',
      title: `Profit margin below target: ${(avgProfitMargin * 100).toFixed(1)}%`,
      priority: 'medium'
    }] : []),
    ...(totalRevenue > 0 ? [{
      type: 'revenue_update',
      title: `Total revenue: ₹${totalRevenue.toLocaleString()}`,
      priority: 'medium'
    }] : [])
  ];

  const roleTitle = userRole === 'admin' ? 'Admin Daily Digest' : 'Operations Daily Digest';
  const focusAreas = [
    ...pendingLeadFollowups.slice(0, 3).map((lead: any) => `Follow up with ${lead.clientName}`),
    ...(todayTasks.length + overdueTasks.length > 0 ? ['Close dated task backlog'] : []),
    ...(highValueMissingNextAction.length > 0 ? ['Close next action gaps'] : []),
    ...(activeLeads.some((lead: any) => ['New', 'Call Booked'].includes(lead.currentStage)) ? ['Schedule pending client meetings'] : []),
    ...(activeLeads.length > 0 ? ['Build sales/client momentum'] : []),
  ].slice(0, 5);

  const digestSections = [
    {
      title: 'Action Items Today',
      count: leadsActionToday.length + todayTasks.length + overdueTasks.length,
      icon: CheckSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      items: [
        ...overdueTasks.map((task: any) => ({ title: `Overdue task: ${task.title}` })),
        ...todayTasks.map((task: any) => ({ title: `Task: ${task.title}` })),
        ...leadsActionToday.map((lead: any) => ({ title: `Follow-up: ${lead.clientName}` })),
      ].slice(0, 3),
      actionText: 'Review Tasks',
      path: '/tasks',
    },
    {
      title: 'Pipeline Value',
      count: Math.round(pipelineValue / 1000),
      icon: IndianRupee,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      items: [`₹${pipelineValue.toLocaleString()} total pipeline value`],
      actionText: 'View Details',
      path: '/leads',
    },
    {
      title: 'Follow-Up Required',
      count: overdueLeadFollowups.length + pendingLeadFollowups.length,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      items: [
        ...overdueLeadFollowups.map((lead: any) => ({ title: `Overdue follow-up: ${lead.clientName}` })),
        ...pendingLeadFollowups.map((lead: any) => ({ title: `Pending follow-up: ${lead.clientName}` })),
      ].slice(0, 3),
      actionText: 'Take Action',
      path: '/tasks',
    },
    {
      title: 'High Priority Tasks',
      count: highPriorityTasks.length,
      icon: AlertTriangle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      items: highPriorityTasks.slice(0, 3).map((task: any) => ({ title: task.title })),
      actionText: 'Open Tasks',
      path: '/tasks',
    },
    {
      title: 'Revenue Metrics',
      count: Math.round((avgProfitMargin * 100) || 0),
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      items: financeAlerts.slice(0, 3),
      actionText: 'Review Finances',
      path: '/admin-pl',
    }
  ];

  return (
    <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-serif font-semibold text-gray-800">
              {roleTitle}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">Real pending leads, follow-ups, tasks, and pipeline movement</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge className="bg-purple-100 text-purple-700">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </Badge>
            <Clock className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {digestSections.slice(0, 4).map((section) => (
            <div key={section.title} className={`${section.bgColor} rounded-lg p-3 text-center`}>
              <section.icon className={`w-5 h-5 ${section.color} mx-auto mb-1`} />
              <div className={`text-lg font-bold ${section.color}`}>{section.count}</div>
              <div className="text-xs text-gray-600">{section.title.split(' ')[0]}</div>
            </div>
          ))}
        </div>

        {/* Detailed Sections */}
        <div className="space-y-4">
          {digestSections.map((section) => (
            <div key={section.title} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-800 flex items-center">
                  <section.icon className={`w-4 h-4 mr-2 ${section.color}`} />
                  {section.title}
                  {section.count > 0 && (
                    <Badge className="ml-2 bg-gray-100 text-gray-700">
                      {section.count}
                    </Badge>
                  )}
                </h4>
                {section.count > 0 && (
                  <Button size="sm" variant="outline" className="text-xs" onClick={() => window.location.href = section.path}>
                    {section.actionText}
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                )}
              </div>
              
              {section.count > 0 ? (
                <div className="space-y-2">
                  {section.items.map((item: any, index: number) => (
                    <div key={index} className="text-sm text-gray-600 flex items-center">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2"></div>
                      {typeof item === 'string' ? item : (item.title || item.description)}
                    </div>
                  ))}
                  {section.items.length < section.count && (
                    <div className="text-xs text-gray-500">
                      +{section.count - section.items.length} more items
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No records in this category.</p>
              )}
            </div>
          ))}
        </div>

        {/* Focus Areas for Role */}
        <div className="mt-6 bg-white rounded-lg p-4 border border-purple-200">
          <h4 className="font-medium text-gray-800 mb-3">Today's Focus Areas</h4>
          <div className="flex flex-wrap gap-2">
            {focusAreas.length === 0 && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                No pending operational focus found
              </Badge>
            )}
            {focusAreas.map((area) => (
              <Badge key={area} variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                {area}
              </Badge>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-4 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            Last updated: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="flex space-x-2">
            <Button size="sm" variant="outline" disabled>
              Export Later
            </Button>
            <Button size="sm" className="bg-purple-600 text-white hover:bg-purple-700" disabled>
              Send Later
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
