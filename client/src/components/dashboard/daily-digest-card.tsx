import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CheckSquare, 
  MessageCircle, 
  DollarSign, 
  AlertTriangle, 
  Clock,
  Users,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import type { Wedding } from "@shared/schema";

interface DailyDigestCardProps {
  wedding: Wedding;
  userRole: string;
}

export default function DailyDigestCard({ wedding, userRole }: DailyDigestCardProps) {
  const { data: tasks = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/tasks`],
  }) as { data: any[] };

  const { data: guests = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/guests`],
  }) as { data: any[] };

  const { data: budgetItems = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/budget`],
  }) as { data: any[] };

  // Today's date for calculations
  const today = new Date().toISOString().split('T')[0];
  
  // Tasks due today
  const tasksDueToday = tasks.filter((task: any) => 
    task.dueDate === today && task.status !== 'completed'
  );

  // Pending client replies (simulated based on guest responses)
  const pendingClientReplies = guests.filter((guest: any) => 
    guest.rsvpStatus === 'pending'
  ).length;

  // Follow-up triggers
  const followUpTriggers = [
    ...tasks.filter((task: any) => 
      task.dueDate < today && task.status !== 'completed'
    ).map((task: any) => ({
      type: 'overdue_task',
      title: `Overdue: ${task.title}`,
      priority: 'high'
    })),
    ...(pendingClientReplies > 0 ? [{
      type: 'rsvp_followup',
      title: `${pendingClientReplies} RSVP reminders needed`,
      priority: 'medium'
    }] : [])
  ];

  // Finance alerts
  const totalEstimated = budgetItems.reduce((sum: number, item: any) => sum + (item.estimatedCost || 0), 0);
  const totalPaid = budgetItems.reduce((sum: number, item: any) => sum + (item.paidAmount || 0), 0);
  const pendingAdvance = totalEstimated * 0.5 - totalPaid; // Assuming 50% advance expected
  
  const overBudgetItems = budgetItems.filter((item: any) => 
    item.actualCost && item.estimatedCost && item.actualCost > item.estimatedCost
  );

  const financeAlerts = [
    ...(pendingAdvance > 0 ? [{
      type: 'pending_advance',
      title: `Pending advance: ₹${pendingAdvance.toLocaleString()}`,
      priority: 'high'
    }] : []),
    ...overBudgetItems.map((item: any) => ({
      type: 'over_budget',
      title: `${item.category} over budget`,
      priority: 'medium'
    }))
  ];

  const getRoleSpecificContent = () => {
    switch (userRole?.toLowerCase()) {
      case 'planner':
        return {
          title: 'PS Daily Digest',
          subtitle: 'Project Supervisor Overview',
          focusAreas: ['Tasks Due Today', 'Team Coordination', 'Client Communication']
        };
      case 'admin':
        return {
          title: 'AS Daily Digest',
          subtitle: 'Admin Supervisor Overview', 
          focusAreas: ['Budget Monitoring', 'Vendor Management', 'Timeline Control']
        };
      default:
        return {
          title: 'HS Daily Digest',
          subtitle: 'Head Supervisor Overview',
          focusAreas: ['Strategic Overview', 'Finance Alerts', 'Quality Control']
        };
    }
  };

  const roleContent = getRoleSpecificContent();

  const digestSections = [
    {
      title: 'Tasks Due Today',
      count: tasksDueToday.length,
      icon: CheckSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      items: tasksDueToday.slice(0, 3),
      actionText: 'Review Tasks'
    },
    {
      title: 'Pending Client Replies',
      count: pendingClientReplies,
      icon: MessageCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      items: [`${pendingClientReplies} guests haven't responded to RSVP`],
      actionText: 'Send Reminders'
    },
    {
      title: 'Follow-Up Triggers',
      count: followUpTriggers.length,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      items: followUpTriggers.slice(0, 3),
      actionText: 'Take Action'
    },
    {
      title: 'Finance Alerts',
      count: financeAlerts.length,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      items: financeAlerts.slice(0, 3),
      actionText: 'Review Finances'
    }
  ];

  return (
    <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-serif font-semibold text-gray-800">
              {roleContent.title}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">{roleContent.subtitle}</p>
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
          {digestSections.map((section) => (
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
                  <Button size="sm" variant="outline" className="text-xs">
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
                <p className="text-sm text-gray-500">All clear</p>
              )}
            </div>
          ))}
        </div>

        {/* Focus Areas for Role */}
        <div className="mt-6 bg-white rounded-lg p-4 border border-purple-200">
          <h4 className="font-medium text-gray-800 mb-3">Today's Focus Areas</h4>
          <div className="flex flex-wrap gap-2">
            {roleContent.focusAreas.map((area) => (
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
            <Button size="sm" variant="outline">
              Export Report
            </Button>
            <Button size="sm" className="bg-purple-600 text-white hover:bg-purple-700">
              Send Update
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}