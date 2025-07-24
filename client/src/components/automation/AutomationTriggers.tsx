import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Building, 
  Rocket, 
  Bug, 
  Sunrise, 
  Zap,
  Clock,
  AlertTriangle,
  CheckCircle,
  Activity
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

export function AutomationTriggers() {
  const queryClient = useQueryClient();

  const triggerAutomationMutation = useMutation({
    mutationFn: (automation: string) => apiRequest(`/api/sol/trigger/${automation}`, {
      method: 'POST'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sol/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/sol/messages'] });
    }
  });

  const automationTriggers = [
    {
      id: 'client-onboarding-watcher',
      name: 'Client Onboarding Watcher',
      description: 'Monitors new clients who haven\'t logged into portal within 24 hours',
      icon: Users,
      color: 'border-rose-200 hover:bg-rose-50',
      textColor: 'text-rose-800',
      bgColor: 'bg-rose-50',
      emoji: '👥',
      frequency: '24h monitoring',
      lastRun: '2 hours ago',
      status: 'active'
    },
    {
      id: 'team-login-monitor',
      name: 'Team Login Monitor',
      description: 'Alerts when team members haven\'t logged in for 48+ hours',
      icon: Building,
      color: 'border-blue-200 hover:bg-blue-50',
      textColor: 'text-blue-800',
      bgColor: 'bg-blue-50',
      emoji: '🏢',
      frequency: '48h threshold',
      lastRun: '6 hours ago',
      status: 'active'
    },
    {
      id: 'launch-asset-tracker',
      name: 'Launch Asset Tracker',
      description: 'Tracks project completion and missing launch assets',
      icon: Rocket,
      color: 'border-green-200 hover:bg-green-50',
      textColor: 'text-green-800',
      bgColor: 'bg-green-50',
      emoji: '🚀',
      frequency: 'Real-time',
      lastRun: '1 hour ago',
      status: 'active'
    },
    {
      id: 'bug-heat-map',
      name: 'Bug Heat Map Generator',
      description: 'Daily system analysis and bug priority mapping',
      icon: Bug,
      color: 'border-orange-200 hover:bg-orange-50',
      textColor: 'text-orange-800',
      bgColor: 'bg-orange-50',
      emoji: '🐛',
      frequency: 'Daily 5 PM',
      lastRun: 'Yesterday 5:00 PM',
      status: 'scheduled'
    },
    {
      id: 'sacred-ritual-reminder',
      name: 'Sacred Ritual Reminders',
      description: 'Morning alignment messages and CEO wellness checks',
      icon: Sunrise,
      color: 'border-purple-200 hover:bg-purple-50',
      textColor: 'text-purple-800',
      bgColor: 'bg-purple-50',
      emoji: '🌅',
      frequency: '9 AM daily',
      lastRun: 'Today 9:00 AM',
      status: 'completed'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'scheduled':
        return <Badge className="bg-blue-100 text-blue-800">Scheduled</Badge>;
      case 'completed':
        return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Activity className="w-4 h-4 text-green-600" />;
      case 'scheduled':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-gray-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-600" />
            Sol's 5 Advanced Automation Triggers
          </CardTitle>
          <CardDescription>
            Strategic monitoring systems for luxury wedding empire management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {automationTriggers.map((trigger) => (
              <Card key={trigger.id} className={`${trigger.color} transition-colors`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="text-2xl">{trigger.emoji}</div>
                      <div className="text-sm font-medium">{trigger.name}</div>
                    </div>
                    {getStatusIcon(trigger.status)}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-gray-600 mb-3">{trigger.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Frequency:</span>
                      <span className="font-medium">{trigger.frequency}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Last Run:</span>
                      <span className="font-medium">{trigger.lastRun}</span>
                    </div>
                    <div className="flex justify-between text-xs items-center">
                      <span className="text-gray-500">Status:</span>
                      {getStatusBadge(trigger.status)}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => triggerAutomationMutation.mutate(trigger.id)}
                    disabled={triggerAutomationMutation.isPending}
                  >
                    {triggerAutomationMutation.isPending ? 'Triggering...' : 'Trigger Now'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Automation Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            Recent Automation Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div className="flex-1">
                <div className="font-medium text-green-900">Sacred Ritual Reminder executed successfully</div>
                <div className="text-sm text-green-600">Morning alignment sent to CEO at 9:00 AM</div>
              </div>
              <div className="text-xs text-green-500">2 hours ago</div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <div className="font-medium text-blue-900">Team Login Monitor alert triggered</div>
                <div className="text-sm text-blue-600">Operations team inactive for 18+ hours</div>
              </div>
              <div className="text-xs text-blue-500">4 hours ago</div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <div className="flex-1">
                <div className="font-medium text-orange-900">Client Onboarding Watcher detected issue</div>
                <div className="text-sm text-orange-600">3 clients haven't logged in after 24h invitation</div>
              </div>
              <div className="text-xs text-orange-500">6 hours ago</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}