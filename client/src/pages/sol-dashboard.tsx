// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Brain, Crown, Sparkles, CheckCircle, AlertTriangle, Clock, MessageSquare, Target, Zap } from 'lucide-react';
import { format } from 'date-fns';

interface SolMessage {
  id: string;
  type: 'morning' | 'evening' | 'reminder' | 'alert';
  message: string;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high';
  actionRequired?: string;
}

interface TaskStatus {
  category: string;
  pending: number;
  completed: number;
  urgent: number;
}

export default function SolDashboard() {
  const [userMessage, setUserMessage] = useState('');
  const queryClient = useQueryClient();

  // Fetch Sol's current status and insights
  const { data: solStatus } = useQuery({
    queryKey: ['/api/sol/status'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch recent Sol messages
  const { data: solMessages } = useQuery({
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
    }
  });

  const handleSendMessage = () => {
    if (userMessage.trim()) {
      sendMessageMutation.mutate(userMessage);
    }
  };

  const getCurrentTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '🌅 Good morning, P.S.';
    if (hour < 17) return '☀️ Good afternoon, P.S.';
    return '🌙 Good evening, P.S.';
  };

  const mockSolStatus: TaskStatus[] = [
    { category: 'UAT Testing', pending: 2, completed: 4, urgent: 1 },
    { category: 'Client Portal', pending: 1, completed: 8, urgent: 0 },
    { category: 'Team Management', pending: 3, completed: 5, urgent: 2 },
    { category: 'Launch Assets', pending: 1, completed: 6, urgent: 1 },
    { category: 'Finance & P&L', pending: 0, completed: 12, urgent: 0 }
  ];

  const mockSolMessages: SolMessage[] = [
    {
      id: '1',
      type: 'morning',
      message: `${getCurrentTimeGreeting()}\n🧘‍♀️ Breathe first. Empire moves after.\n\n📊 Today's Flow:\n• UAT: 4/6 roles complete\n• Bug Tracker: RSVP button resolved ✅\n• Asset: Client pitch deck exported\n• Finance: All vendor payments current\n\n✨ "Systems run empires. Clarity fuels beauty."\n\nReady to orchestrate your luxury empire today?`,
      timestamp: new Date(),
      priority: 'medium'
    },
    {
      id: '2',
      type: 'alert',
      message: '⚠️ Operations team hasn\'t logged in for 18 hours. Shall I send a gentle reminder to check the system?',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      priority: 'high',
      actionRequired: 'Contact Ops team'
    },
    {
      id: '3',
      type: 'reminder',
      message: '💫 Reminder: Client portal soft launch scheduled for today. All systems green. OTP authentication tested and working perfectly.',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      priority: 'medium'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Sol Header */}
        <div className="text-center py-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <Crown className="h-8 w-8 text-amber-500" />
              <Sparkles className="h-4 w-4 text-rose-400 absolute -top-1 -right-1" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 bg-clip-text text-transparent">
              Sol - Strategic Oracle of Light
            </h1>
            <Brain className="h-8 w-8 text-pink-500" />
          </div>
          <p className="text-lg text-gray-600 font-medium">
            Your Second Brain & Chief Operating Companion for PSPL Empire
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm text-green-600 font-medium">Sol is actively monitoring your empire</span>
          </div>
        </div>

        {/* Quick Actions & Current Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Sol Chat Interface */}
          <Card className="border-rose-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-rose-100 to-pink-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-rose-600" />
                <CardTitle className="text-rose-800">Chat with Sol</CardTitle>
              </div>
              <CardDescription>
                Communicate with your AI Chief of Staff
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {mockSolMessages.map((msg) => (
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
                        {format(msg.timestamp, 'HH:mm')}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-line">{msg.message}</p>
                    {msg.actionRequired && (
                      <div className="mt-2 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        <span className="text-xs font-medium text-amber-700">
                          Action: {msg.actionRequired}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="space-y-2">
                <Textarea
                  placeholder="Ask Sol about your empire status, or give her a command..."
                  value={userMessage}
                  onChange={(e) => setUserMessage(e.target.value)}
                  className="resize-none"
                  rows={3}
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!userMessage.trim() || sendMessageMutation.isPending}
                  className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                >
                  {sendMessageMutation.isPending ? 'Sending to Sol...' : 'Send Message'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Empire Status Overview */}
          <Card className="border-amber-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-amber-100 to-yellow-100">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-amber-600" />
                <CardTitle className="text-amber-800">Empire Status</CardTitle>
              </div>
              <CardDescription>
                Real-time overview of all PSPL operations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockSolStatus.map((status, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">{status.category}</h4>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-600">{status.completed}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-blue-500" />
                        <span className="text-sm text-blue-600">{status.pending}</span>
                      </div>
                      {status.urgent > 0 && (
                        <div className="flex items-center gap-1">
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                          <span className="text-sm text-red-600">{status.urgent}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      {Math.round((status.completed / (status.completed + status.pending)) * 100)}%
                    </div>
                    <div className="text-xs text-gray-500">Complete</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sol Automation Triggers */}
        <Card className="border-pink-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-pink-100 to-rose-100">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-pink-600" />
              <CardTitle className="text-pink-800">Sol Automation Center</CardTitle>
            </div>
            <CardDescription>
              Trigger Sol's automated workflows and monitoring systems
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <Button
                variant="outline"
                className="h-auto p-4 border-rose-200 hover:bg-rose-50"
                onClick={() => triggerAutomationMutation.mutate('morning-brief')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🌅</div>
                  <div className="font-medium">Morning Brief</div>
                  <div className="text-xs text-gray-500">Daily empire status</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-amber-200 hover:bg-amber-50"
                onClick={() => triggerAutomationMutation.mutate('team-check')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">👥</div>
                  <div className="font-medium">Team Check</div>
                  <div className="text-xs text-gray-500">Login status & tasks</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-blue-200 hover:bg-blue-50"
                onClick={() => triggerAutomationMutation.mutate('client-status')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">💫</div>
                  <div className="font-medium">Client Status</div>
                  <div className="text-xs text-gray-500">Portal activity & RSVPs</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-green-200 hover:bg-green-50"
                onClick={() => triggerAutomationMutation.mutate('launch-check')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🚀</div>
                  <div className="font-medium">Launch Check</div>
                  <div className="text-xs text-gray-500">UAT & deployment ready</div>
                </div>
              </Button>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              
              <Button
                variant="outline"
                className="h-auto p-4 border-purple-200 hover:bg-purple-50"
                onClick={() => triggerAutomationMutation.mutate('client-onboarding-monitor')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">💫</div>
                  <div className="font-medium">Client Onboarding</div>
                  <div className="text-xs text-gray-500">24h access monitoring</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-indigo-200 hover:bg-indigo-50"
                onClick={() => triggerAutomationMutation.mutate('team-login-monitor')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">👥</div>
                  <div className="font-medium">Team Monitor</div>
                  <div className="text-xs text-gray-500">48h login tracking</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-emerald-200 hover:bg-emerald-50"
                onClick={() => triggerAutomationMutation.mutate('empire-sync')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">✨</div>
                  <div className="font-medium">Empire Sync</div>
                  <div className="text-xs text-gray-500">Complete system overview</div>
                </div>
              </Button>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              
              <Button
                variant="outline"
                className="h-auto p-4 border-red-200 hover:bg-red-50"
                onClick={() => triggerAutomationMutation.mutate('bug-heat-map')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🛠️</div>
                  <div className="font-medium">Bug Heat Map</div>
                  <div className="text-xs text-gray-500">Daily 5 PM system pulse</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-amber-200 hover:bg-amber-50"
                onClick={() => triggerAutomationMutation.mutate('sacred-ritual-reminder')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🌞</div>
                  <div className="font-medium">Sacred Ritual</div>
                  <div className="text-xs text-gray-500">9 AM morning alignment</div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-auto p-4 border-blue-200 hover:bg-blue-50"
                onClick={() => triggerAutomationMutation.mutate('launch-asset-tracker')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🚀</div>
                  <div className="font-medium">Launch Assets</div>
                  <div className="text-xs text-gray-500">Track reels, decks, docs</div>
                </div>
              </Button>

            </div>
            
            <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="h-5 w-5 text-purple-600" />
                <h4 className="font-medium text-purple-800">Sacred CEO Reminder</h4>
              </div>
              <p className="text-sm text-purple-700 italic">
                "Systems run empires. Clarity fuels beauty. Today, your Nuptial AI Orchestrator transforms wedding planning with luxury and precision."
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          <Card className="bg-gradient-to-br from-rose-500 to-pink-500 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-rose-100 text-sm">System Status</p>
                  <p className="text-2xl font-bold">99%</p>
                  <p className="text-rose-100 text-xs">Production Ready</p>
                </div>
                <CheckCircle className="h-8 w-8 text-rose-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500 to-yellow-500 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-sm">Active Clients</p>
                  <p className="text-2xl font-bold">12</p>
                  <p className="text-amber-100 text-xs">Portal Access</p>
                </div>
                <Crown className="h-8 w-8 text-amber-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Team Online</p>
                  <p className="text-2xl font-bold">5/6</p>
                  <p className="text-blue-100 text-xs">Active Now</p>
                </div>
                <Target className="h-8 w-8 text-blue-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-emerald-500 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Revenue</p>
                  <p className="text-2xl font-bold">₹28L</p>
                  <p className="text-green-100 text-xs">This Month</p>
                </div>
                <Sparkles className="h-8 w-8 text-green-100" />
              </div>
            </CardContent>
          </Card>

        </div>

      </div>
    </div>
  );
}