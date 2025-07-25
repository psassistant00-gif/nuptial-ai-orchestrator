import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MessageSquare, 
  Send, 
  CheckCircle, 
  AlertCircle,
  Zap,
  Bot,
  Calendar,
  BarChart3,
  Shield,
  Bell
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export function TelegramIntegration() {
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Test Telegram connection
  const testTelegramMutation = useMutation({
    mutationFn: () => apiRequest('/api/telegram/test', { method: 'POST' }),
    onSuccess: (data) => {
      setTestStatus(data.success ? 'success' : 'error');
      toast({
        title: data.success ? 'Telegram Connected!' : 'Connection Failed',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    },
    onError: () => {
      setTestStatus('error');
      toast({
        title: 'Connection Error',
        description: 'Failed to test Telegram connection',
        variant: 'destructive',
      });
    }
  });

  // Send morning brief
  const morningBriefMutation = useMutation({
    mutationFn: () => apiRequest('/api/telegram/morning-brief', { method: 'POST' }),
    onSuccess: (data) => {
      toast({
        title: data.success ? 'Morning Brief Sent!' : 'Failed to Send',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    }
  });

  // Send weekly report
  const weeklyReportMutation = useMutation({
    mutationFn: () => apiRequest('/api/telegram/weekly-report', { method: 'POST' }),
    onSuccess: (data) => {
      toast({
        title: data.success ? 'Weekly Report Sent!' : 'Failed to Send',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    }
  });

  const handleTestConnection = () => {
    setTestStatus('testing');
    testTelegramMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            Sol AI Telegram Bot
          </CardTitle>
          <CardDescription>
            Interactive Telegram bot for real-time business communications and AI assistance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              <span>Connection Status</span>
            </div>
            <Badge variant={testStatus === 'success' ? 'default' : testStatus === 'error' ? 'destructive' : 'secondary'}>
              {testStatus === 'idle' && 'Not Tested'}
              {testStatus === 'testing' && 'Testing...'}
              {testStatus === 'success' && 'Connected'}
              {testStatus === 'error' && 'Failed'}
            </Badge>
          </div>

          <Button 
            onClick={handleTestConnection}
            disabled={testTelegramMutation.isPending}
            className="w-full"
          >
            {testTelegramMutation.isPending ? 'Testing Connection...' : 'Test Telegram Connection'}
          </Button>

          {testStatus === 'success' && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Telegram bot is connected and ready! Check your Telegram for the test message.
              </AlertDescription>
            </Alert>
          )}

          {testStatus === 'error' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Connection failed. Please check your TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID configuration.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Bot Commands */}
      <Card>
        <CardHeader>
          <CardTitle>Available Bot Commands</CardTitle>
          <CardDescription>
            Use these commands in your Telegram chat with the Sol AI bot
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-gray-700">Status & Reports</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded">/status</code>
                  <span className="text-gray-600">Empire overview</span>
                </div>
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded">/brief</code>
                  <span className="text-gray-600">Daily insights</span>
                </div>
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded">/analytics</code>
                  <span className="text-gray-600">Business metrics</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-sm text-gray-700">Operations</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded">/leads</code>
                  <span className="text-gray-600">Recent leads</span>
                </div>
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded">/urgent</code>
                  <span className="text-gray-600">Priority tasks</span>
                </div>
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded">/security</code>
                  <span className="text-gray-600">Security status</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Automated Messages */}
      <Card>
        <CardHeader>
          <CardTitle>Automated Notifications</CardTitle>
          <CardDescription>
            Send automated business intelligence directly to your Telegram
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={() => morningBriefMutation.mutate()}
              disabled={morningBriefMutation.isPending}
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
            >
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span className="font-medium">Send Morning Brief</span>
                </div>
                <span className="text-xs text-gray-500 mt-1">
                  Daily strategic overview and priorities
                </span>
              </div>
            </Button>

            <Button 
              onClick={() => weeklyReportMutation.mutate()}
              disabled={weeklyReportMutation.isPending}
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
            >
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  <span className="font-medium">Send Weekly Report</span>
                </div>
                <span className="text-xs text-gray-500 mt-1">
                  Comprehensive business analytics
                </span>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Interactive Features
          </CardTitle>
          <CardDescription>
            Advanced Telegram bot capabilities for seamless business management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Bell className="w-5 h-5 text-blue-600" />
              <div>
                <div className="font-medium text-sm">Real-time Alerts</div>
                <div className="text-xs text-gray-600">Instant business notifications</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <MessageSquare className="w-5 h-5 text-green-600" />
              <div>
                <div className="font-medium text-sm">AI Conversations</div>
                <div className="text-xs text-gray-600">Natural language queries</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <Shield className="w-5 h-5 text-purple-600" />
              <div>
                <div className="font-medium text-sm">Security Updates</div>
                <div className="text-xs text-gray-600">System health monitoring</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">1</span>
              <div>
                <strong>Test Connection:</strong> Click "Test Telegram Connection" above to verify your bot is working
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">2</span>
              <div>
                <strong>Start Chatting:</strong> Send <code>/start</code> to your Telegram bot to see all available commands
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">3</span>
              <div>
                <strong>Get Updates:</strong> Use automated notifications to receive regular business intelligence
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">4</span>
              <div>
                <strong>AI Assistance:</strong> Send any natural language query to Sol for strategic insights
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}