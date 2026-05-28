import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckSquare, Clock, IndianRupee, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
interface PinkPriorityViewProps {
  leads: any[];
  tasks?: any[];
}

type PriorityItem = {
  id: string;
  taskId?: number;
  type: string;
  source: string;
  title: string;
  linkedName: string;
  priority: string;
  dueDate: string;
  dueTime: string;
  status: string;
  description: string;
  urgency: string;
  icon: typeof AlertTriangle;
  action: string;
  path: string;
};

export default function PinkPriorityView({ leads, tasks = [] }: PinkPriorityViewProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const today = new Date().toISOString().split('T')[0];
  const openLeadStages = new Set(['New', 'Call Booked', 'Proposal Sent', 'Follow-Up']);
  const openTasks = tasks.filter((task: any) =>
    task.status !== 'completed' &&
    task.status !== 'cancelled' &&
    task.status !== 'archived' &&
    task.status !== 'deleted'
  );

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: number) => apiRequest(`/api/tasks/${taskId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({ title: 'Task removed' });
    },
    onError: (error) => {
      toast({
        title: 'Could not remove task',
        description: error instanceof Error ? error.message : 'Please retry.',
        variant: 'destructive',
      });
    },
  });

  const dueStatus = (dueDate?: string | null) => {
    if (!dueDate) return 'no date set';
    const date = dueDate.split('T')[0];
    if (date < today) return 'overdue';
    if (date === today) return 'due today';
    return 'pending';
  };

  const dateLabel = (dueDate?: string | null) => dueDate ? dueDate.split('T')[0] : 'No due date set';
  const timeLabel = (value?: string | null) => {
    if (!value) return 'No follow-up time set';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'No follow-up time set';
    const hasTime = !value.endsWith('T00:00:00.000Z') && !value.endsWith('T00:00:00Z');
    return hasTime ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No follow-up time set';
  };

  const leadFollowups = leads.filter((lead: any) =>
    lead.status !== 'lost' &&
    lead.currentStage !== 'Won' &&
    lead.currentStage !== 'Lost' &&
    (lead.nextFollowUpDate || lead.currentStage === 'Follow-Up')
  );

  const highValueNoNextAction = leads.filter((lead: any) =>
    lead.status !== 'lost' &&
    openLeadStages.has(lead.currentStage || 'New') &&
    Number(lead.budgetEstimate || 0) >= 1000000 &&
    !lead.nextFollowUpDate
  );
  const highProfitLeads = leads.filter((lead: any) =>
    lead.status !== 'lost' &&
    openLeadStages.has(lead.currentStage || 'New') &&
    Number(lead.expectedProfitAmount || 0) >= 500000
  );

  const urgentDeliverables: PriorityItem[] = [
    ...highProfitLeads.map((lead: any) => ({
      id: `profit-${lead.id}`,
      type: 'profit',
      source: 'lead',
      title: `High-profit lead: ${lead.clientName}`,
      linkedName: lead.clientName,
      priority: Number(lead.probability || 0) >= 0.5 ? 'high' : 'medium',
      dueDate: dateLabel(lead.nextFollowUpDate),
      dueTime: timeLabel(lead.nextFollowUpDate),
      status: dueStatus(lead.nextFollowUpDate),
      description: `Expected profit ₹${Number(lead.expectedProfitAmount || 0).toLocaleString()} • Weighted ₹${Number(lead.expectedWeightedProfit || 0).toLocaleString()}`,
      urgency: Number(lead.probability || 0) >= 0.5 ? 'high' : 'medium',
      icon: IndianRupee,
      action: 'Open Lead',
      path: '/leads',
    })),

    ...leadFollowups.map((lead: any) => {
      const status = dueStatus(lead.nextFollowUpDate);
      return {
        id: `lead-followup-${lead.id}`,
        type: 'lead',
        source: 'lead',
        title: `Follow up with ${lead.clientName}`,
        linkedName: lead.clientName,
        priority: lead.status === 'active' ? 'high' : 'medium',
        dueDate: dateLabel(lead.nextFollowUpDate),
        dueTime: timeLabel(lead.nextFollowUpDate),
        status,
        description: `${lead.currentStage || 'Lead'} • ₹${Number(lead.budgetEstimate || 0).toLocaleString()}`,
        urgency: status === 'overdue' || status === 'due today' ? 'high' : 'medium',
        icon: Clock,
        action: 'Open Lead',
        path: '/leads',
      };
    }),

    ...openTasks.map((task: any) => {
      const status = dueStatus(task.dueDate);
      return {
      id: `task-${task.id}`,
      taskId: task.id,
      type: 'task',
      source: 'task',
      title: task.title,
      linkedName: `Wedding #${task.weddingId}`,
      priority: task.priority || 'medium',
      dueDate: dateLabel(task.dueDate),
      dueTime: 'No due time set',
      status,
      description: task.description || 'No task description set',
      urgency: task.priority === 'urgent' || status === 'overdue' ? 'critical' : task.priority === 'high' || status === 'due today' ? 'high' : 'medium',
      icon: CheckSquare,
      action: 'Open Task',
      path: '/tasks',
      };
    }),
    
    ...highValueNoNextAction.map((lead: any) => ({
      id: `risk-${lead.id}`,
      type: 'pipeline',
      source: 'lead',
      title: `Set next action for ${lead.clientName}`,
      linkedName: lead.clientName,
      priority: 'high',
      dueDate: 'No due date set',
      dueTime: 'No follow-up time set',
      status: 'no date set',
      description: `₹${Number(lead.budgetEstimate || 0).toLocaleString()} • ${lead.currentStage || 'New'}`,
      urgency: 'high',
      icon: IndianRupee,
      action: 'Open Lead',
      path: '/leads'
    }))
  ].sort((a: any, b: any) => {
    const rank: Record<string, number> = { overdue: 0, 'due today': 1, pending: 2, 'no date set': 3 };
    const urgencyRank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return (rank[a.status] ?? 4) - (rank[b.status] ?? 4) || (urgencyRank[a.urgency] ?? 4) - (urgencyRank[b.urgency] ?? 4);
  });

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
                      <div className="mt-2 grid grid-cols-1 gap-1 text-xs text-gray-600 md:grid-cols-2">
                        <span>Linked: {item.linkedName}</span>
                        <span>Due: {item.dueDate}</span>
                        <span>Time: {item.dueTime}</span>
                        <span>Source: {item.source}</span>
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge className={`text-xs ${
                          item.urgency === 'critical' ? 'bg-red-100 text-red-700' :
                          item.urgency === 'high' ? 'bg-pink-100 text-pink-700' :
                          'bg-orange-100 text-orange-700'
                        }`}>
                          {item.urgency.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {item.status.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {String(item.priority).toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => window.location.href = item.path}
                      className="bg-white hover:bg-pink-50 border-pink-200 text-pink-700"
                    >
                      {item.action}
                    </Button>
                    {typeof item.taskId === 'number' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteTaskMutation.mutate(item.taskId!)}
                        disabled={deleteTaskMutation.isPending}
                        className="bg-white text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {urgentDeliverables.length > 5 && (
              <div className="text-center pt-4">
                <Button variant="ghost" onClick={() => window.location.href = '/tasks'} className="text-pink-600 hover:text-pink-700">
                  View {urgentDeliverables.length - 5} more urgent items →
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-800">No pending priorities found</h3>
            <p className="text-gray-600">No open tasks, follow-ups, or high-value lead gaps are currently in the database.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
