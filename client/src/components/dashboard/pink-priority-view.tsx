import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock, Users, DollarSign, MessageCircle, Calendar } from "lucide-react";
interface PinkPriorityViewProps {
  leads: any[];
}

export default function PinkPriorityView({ leads }: PinkPriorityViewProps) {
  const { data: pnlEntries = [] } = useQuery({
    queryKey: ["/api/pnl-entries"],
  });

  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics/revenue-forecast"],
  });

  // Calculate urgent deliverables based on leads
  const today = new Date().toISOString().split('T')[0];
  
  // High probability leads needing immediate attention
  const highPriorityLeads = leads.filter((lead: any) => 
    lead.probability >= 80 && lead.currentStage !== 'Won'
  );

  // Overdue follow-ups
  const overdueFollowUps = leads.filter((lead: any) => 
    lead.followUpDate && lead.followUpDate < today && lead.currentStage !== 'Won' && lead.currentStage !== 'Lost'
  );

  // High-value pipeline at risk
  const highValueAtRisk = leads.filter((lead: any) => 
    lead.budgetEstimate > 20000 && 
    lead.probability > 60 && 
    lead.currentStage === 'Follow-Up'
  );

  const urgentDeliverables = [
    ...highPriorityLeads.map((lead: any) => ({
      id: `lead-${lead.id}`,
      type: 'lead',
      title: `High Priority: ${lead.clientName}`,
      description: `${lead.probability}% probability • ₹${lead.budgetEstimate?.toLocaleString()} value`,
      urgency: lead.probability >= 90 ? 'critical' : 'high',
      icon: AlertTriangle,
      action: 'Close Deal'
    })),
    
    ...overdueFollowUps.map((lead: any) => ({
      id: `followup-${lead.id}`,
      type: 'followup',
      title: `Overdue Follow-up: ${lead.clientName}`,
      description: `Due: ${lead.followUpDate} • ${lead.currentStage}`,
      urgency: 'high',
      icon: Clock,
      action: 'Contact Now'
    })),
    
    ...highValueAtRisk.map((lead: any) => ({
      id: `risk-${lead.id}`,
      type: 'risk',
      title: `High Value at Risk: ${lead.clientName}`,
      description: `₹${lead.budgetEstimate?.toLocaleString()} • ${lead.probability}% prob`,
      urgency: 'medium',
      icon: DollarSign,
      action: 'Secure Deal'
    }))
  ];

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 border-red-300 text-red-800';
      case 'high': return 'bg-pink-100 border-pink-300 text-pink-800';
      case 'medium': return 'bg-orange-100 border-orange-300 text-orange-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-pink-600';
      case 'medium': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <Card className="border-pink-200 bg-gradient-to-r from-pink-50 to-rose-50">
      <CardHeader>
        <CardTitle className="text-xl font-serif font-semibold text-gray-800 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-pink-600" />
          Pink Priority View
        </CardTitle>
        <p className="text-sm text-gray-600">Urgent deliverables requiring immediate attention</p>
      </CardHeader>
      
      <CardContent>
        {urgentDeliverables.length > 0 ? (
          <div className="space-y-4">
            {urgentDeliverables.slice(0, 5).map((item) => (
              <div 
                key={item.id} 
                className={`p-4 rounded-lg border-l-4 ${getUrgencyColor(item.urgency)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <item.icon className={`w-5 h-5 mt-0.5 ${getUrgencyIcon(item.urgency)}`} />
                    <div>
                      <h4 className="font-medium text-gray-800">{item.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge className={`text-xs ${
                          item.urgency === 'critical' ? 'bg-red-100 text-red-700' :
                          item.urgency === 'high' ? 'bg-pink-100 text-pink-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {item.urgency.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {item.type.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="bg-white hover:bg-pink-50 border-pink-200 text-pink-700"
                  >
                    {item.action}
                  </Button>
                </div>
              </div>
            ))}
            
            {urgentDeliverables.length > 5 && (
              <div className="text-center pt-4">
                <Button variant="ghost" className="text-pink-600 hover:text-pink-700">
                  View {urgentDeliverables.length - 5} more urgent items →
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-800">All Clear!</h3>
            <p className="text-gray-600">No urgent deliverables at the moment</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}