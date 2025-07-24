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
interface DailyDigestCardProps {
  leads: any[];
  pnlEntries: any[];
  userRole: string;
}

export default function DailyDigestCard({ leads, pnlEntries, userRole }: DailyDigestCardProps) {
  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics/revenue-forecast"],
  });

  // Today's date for calculations
  const today = new Date().toISOString().split('T')[0];
  
  // Leads requiring action today
  const leadsActionToday = leads.filter((lead: any) => 
    lead.followUpDate === today || 
    (lead.contactDate === today && lead.currentStage === 'New')
  );

  // Pipeline health metrics
  const pipelineValue = leads.reduce((sum, lead) => sum + (lead.budgetEstimate || 0), 0);
  const averageDealSize = pipelineValue / (leads.length || 1);
  const conversionRate = ((analytics as any)?.conversionRate || 0);

  // Follow-up triggers based on leads
  const followUpTriggers = [
    ...leads.filter((lead: any) => 
      lead.followUpDate && lead.followUpDate < today && 
      lead.currentStage !== 'Won' && lead.currentStage !== 'Lost'
    ).map((lead: any) => ({
      type: 'overdue_followup',
      title: `Overdue: ${lead.clientName}`,
      priority: 'high',
      value: lead.budgetEstimate
    })),
    ...leads.filter((lead: any) => 
      lead.probability > 80 && lead.currentStage === 'Proposal Sent'
    ).map((lead: any) => ({
      type: 'close_ready',
      title: `Ready to close: ${lead.clientName}`,
      priority: 'high',
      value: lead.budgetEstimate
    }))
  ];

  // Finance alerts from P&L
  const totalRevenue = pnlEntries.reduce((sum: number, entry: any) => sum + (entry.revenue || 0), 0);
  const totalProfit = pnlEntries.reduce((sum: number, entry: any) => sum + (entry.netProfit || 0), 0);
  const avgProfitMargin = pnlEntries.length > 0 ? 
    pnlEntries.reduce((sum: number, entry: any) => sum + (entry.profitMargin || 0), 0) / pnlEntries.length : 0;

  const financeAlerts = [
    ...(avgProfitMargin < 0.2 ? [{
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
      title: 'Action Items Today',
      count: leadsActionToday.length,
      icon: CheckSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      items: leadsActionToday.slice(0, 3),
      actionText: 'Review Tasks'
    },
    {
      title: 'Pipeline Value',
      count: Math.round(pipelineValue / 1000),
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      items: [`₹${pipelineValue.toLocaleString()} total pipeline value`],
      actionText: 'View Details'
    },
    {
      title: 'Follow-Up Required',
      count: followUpTriggers.length,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      items: followUpTriggers.slice(0, 3),
      actionText: 'Take Action'
    },
    {
      title: 'Revenue Metrics',
      count: Math.round((avgProfitMargin * 100) || 0),
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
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