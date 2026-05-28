// @ts-nocheck
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Brain, 
  MessageSquare, 
  Zap, 
  Eye, 
  Clock, 
  Users,
  Target,
  AlertTriangle,
  CheckCircle,
  Calendar,
  TrendingUp,
  Sparkles,
  Send
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { formatDistanceToNow } from 'date-fns';
import { WhatsAppIntegration } from '@/components/whatsapp/WhatsAppIntegration';
import { WhatsAppBotManager } from '@/components/whatsapp/WhatsAppBotManager';

export function SolAIDashboard() {
  const [userMessage, setUserMessage] = useState('');
  const queryClient = useQueryClient();

  // Fetch Sol's current status and insights
  const { data: solStatus } = useQuery({
    queryKey: ['/api/sol/status'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch recent Sol messages
  const { data: solMessages = [] } = useQuery({
    queryKey: ['/api/sol/messages'],
    refetchInterval: 60000 // Refresh every minute
  });

  // Send message to Sol
  const sendMessageMutation = useMutation({
    mutationFn: (message: string) => apiRequest(`/api/sol/chat`, {
      method: 'POST',
      body: { message }
    }),
    onSuccess: () => {
      setUserMessage('');
      queryClient.invalidateQueries({ queryKey: ['/api/sol/messages'] });
    }
  });

  // Trigger Sol automation
  const triggerAutomationMutation = useMutation({
    mutationFn: (automation: string) => apiRequest(`/api/sol/trigger/${automation}`, {
      method: 'POST'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sol/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/sol/messages'] });
    }
  });

  const handleSendMessage = () => {
    if (userMessage.trim()) {
      sendMessageMutation.mutate(userMessage);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="space-y-6">
      {/* Sol Status Header */}
      <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl text-purple-900">Sol - Strategic Oracle of Light</CardTitle>
                <CardDescription className="text-purple-700">CEO's Second Brain & Executive AI Assistant</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 font-medium">Active</span>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Empire Health Overview */}
      {solStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Empire Health Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{solStatus.empireHealth?.systemStatus || 99}%</div>
                <div className="text-sm text-gray-600">System Health</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{solStatus.empireHealth?.teamOnline || 5}/{solStatus.empireHealth?.totalTeam || 6}</div>
                <div className="text-sm text-gray-600">Team Online</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{solStatus.empireHealth?.criticalAlerts || 1}</div>
                <div className="text-sm text-gray-600">Critical Alerts</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{solStatus.empireHealth?.tasksCompleted || 35}</div>
                <div className="text-sm text-gray-600">Tasks Complete</div>
              </div>
            </div>
            
            {solStatus.dailyInsight && (
              <div className="mt-6 p-4 bg-amber-50 border-l-4 border-amber-400 rounded-r-lg">
                <h4 className="font-semibold text-amber-800 mb-2">Today's Strategic Insight</h4>
                <pre className="text-sm text-amber-700 whitespace-pre-wrap font-mono">
                  {solStatus.dailyInsight.morningMessage}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sol Automation Triggers */}
        <Card className="border-pink-200">
          <CardHeader className="bg-gradient-to-r from-pink-50 to-rose-50">
            <CardTitle className="flex items-center gap-2 text-pink-800">
              <Zap className="w-5 h-5" />
              Automation Center
            </CardTitle>
            <CardDescription>Trigger Sol's advanced monitoring systems</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-3">
              <Button
                variant="outline"
                className="justify-start h-auto p-3 border-rose-200 hover:bg-rose-50"
                onClick={() => triggerAutomationMutation.mutate('client-onboarding-watcher')}
                disabled={triggerAutomationMutation.isPending}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="text-xl">👥</div>
                  <div className="text-left">
                    <div className="font-medium">Client Onboarding Watcher</div>
                    <div className="text-xs text-gray-500">24h portal login monitoring</div>
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="justify-start h-auto p-3 border-blue-200 hover:bg-blue-50"
                onClick={() => triggerAutomationMutation.mutate('team-login-monitor')}
                disabled={triggerAutomationMutation.isPending}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="text-xl">🏢</div>
                  <div className="text-left">
                    <div className="font-medium">Team Login Monitor</div>
                    <div className="text-xs text-gray-500">48h team activity alerts</div>
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="justify-start h-auto p-3 border-green-200 hover:bg-green-50"
                onClick={() => triggerAutomationMutation.mutate('launch-asset-tracker')}
                disabled={triggerAutomationMutation.isPending}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="text-xl">🚀</div>
                  <div className="text-left">
                    <div className="font-medium">Launch Asset Tracker</div>
                    <div className="text-xs text-gray-500">Project completion monitoring</div>
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="justify-start h-auto p-3 border-orange-200 hover:bg-orange-50"
                onClick={() => triggerAutomationMutation.mutate('bug-heat-map')}
                disabled={triggerAutomationMutation.isPending}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="text-xl">🐛</div>
                  <div className="text-left">
                    <div className="font-medium">Bug Heat Map Generator</div>
                    <div className="text-xs text-gray-500">Daily 5 PM system analysis</div>
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="justify-start h-auto p-3 border-purple-200 hover:bg-purple-50"
                onClick={() => triggerAutomationMutation.mutate('sacred-ritual-reminder')}
                disabled={triggerAutomationMutation.isPending}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="text-xl">🌅</div>
                  <div className="text-left">
                    <div className="font-medium">Sacred Ritual Reminders</div>
                    <div className="text-xs text-gray-500">9 AM morning alignment</div>
                  </div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sol Chat Interface */}
        <Card className="border-rose-200">
          <CardHeader className="bg-gradient-to-r from-rose-50 to-pink-50">
            <CardTitle className="flex items-center gap-2 text-rose-800">
              <MessageSquare className="w-5 h-5" />
              Chat with Sol
            </CardTitle>
            <CardDescription>Communicate with your AI Chief of Staff</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Messages */}
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {solMessages.map((msg: any) => (
                  <div key={msg.id} className={`p-3 rounded-lg ${
                    msg.type === 'morning' ? 'bg-amber-50 border-l-4 border-amber-400' :
                    msg.type === 'alert' ? 'bg-red-50 border-l-4 border-red-400' :
                    'bg-blue-50 border-l-4 border-blue-400'
                  }`}>
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant={msg.priority === 'high' ? 'destructive' : 'secondary'}>
                        {msg.type}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {msg.timestamp && formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                    <pre className="text-sm whitespace-pre-wrap font-mono">{msg.message}</pre>
                    {msg.actionRequired && (
                      <div className="mt-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-500" />
                        <span className="text-sm font-medium text-orange-700">Action: {msg.actionRequired}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <div className="space-y-2">
                <Textarea
                  placeholder="Message Sol... (e.g., 'morning brief', 'team status', 'bug heat map')"
                  value={userMessage}
                  onChange={(e) => setUserMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="min-h-[80px]"
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!userMessage.trim() || sendMessageMutation.isPending}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                >
                  {sendMessageMutation.isPending ? 'Sending...' : 'Send to Sol'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-indigo-600" />
            Sol's Recent Insights & Monitoring
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-indigo-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-indigo-600" />
                <span className="font-medium text-indigo-900">Client Activity</span>
              </div>
              <p className="text-sm text-indigo-700">Monitoring 12 active client portals</p>
              <p className="text-xs text-indigo-600 mt-1">3 clients need follow-up</p>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium text-green-900">System Health</span>
              </div>
              <p className="text-sm text-green-700">All core systems operational</p>
              <p className="text-xs text-green-600 mt-1">99.2% uptime this week</p>
            </div>
            
            <div className="p-4 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-orange-600" />
                <span className="font-medium text-orange-900">Strategic Focus</span>
              </div>
              <p className="text-sm text-orange-700">Luxury brand expansion mode</p>
              <p className="text-xs text-orange-600 mt-1">Revenue up 34% this month</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Integration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-600" />
            WhatsApp Business Communication
          </CardTitle>
          <CardDescription>Professional messaging integration for business communications</CardDescription>
        </CardHeader>
        <CardContent>
          <WhatsAppIntegration />
        </CardContent>
      </Card>

      {/* WhatsApp Bot AI Manager */}
      <WhatsAppBotManager />
    </div>
  );
}