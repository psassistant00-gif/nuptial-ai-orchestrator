import React, { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  MessageSquare, 
  Send, 
  CheckCircle, 
  AlertCircle,
  Zap,
  Smartphone,
  Calendar,
  BarChart3,
  Shield,
  Bell,
  Settings,
  Users,
  TrendingUp
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export function WhatsAppIntegration() {
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testPhone, setTestPhone] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get WhatsApp configuration status
  const { data: whatsappStatus } = useQuery({
    queryKey: ['/api/whatsapp/status'],
    refetchInterval: 30000
  });

  // Test WhatsApp connection
  const testWhatsAppMutation = useMutation({
    mutationFn: (phoneNumber?: string) => apiRequest('/api/whatsapp/test-connection', {
      method: 'POST',
      body: phoneNumber ? { testPhone: phoneNumber } : {}
    }),
    onMutate: () => setTestStatus('testing'),
    onSuccess: (data: any) => {
      setTestStatus(data.success ? 'success' : 'error');
      toast({
        title: data.success ? 'WhatsApp Connected!' : 'Connection Failed',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    },
    onError: () => {
      setTestStatus('error');
      toast({
        title: 'Connection Error',
        description: 'Failed to test WhatsApp connection',
        variant: 'destructive',
      });
    }
  });

  // Send morning brief
  const morningBriefMutation = useMutation({
    mutationFn: () => apiRequest('/api/whatsapp/morning-brief', {
      method: 'POST'
    }),
    onSuccess: (data: any) => {
      toast({
        title: data.success ? 'Morning Brief Sent!' : 'Failed to Send',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    }
  });

  // Send weekly report
  const weeklyReportMutation = useMutation({
    mutationFn: () => apiRequest('/api/whatsapp/weekly-report', {
      method: 'POST'
    }),
    onSuccess: (data: any) => {
      toast({
        title: data.success ? 'Weekly Report Sent!' : 'Failed to Send',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    }
  });

  // Send daily digest
  const dailyDigestMutation = useMutation({
    mutationFn: () => apiRequest('/api/whatsapp/send-daily-digest', {
      method: 'POST'
    }),
    onSuccess: (data: any) => {
      toast({
        title: data.success ? 'Daily Digest Sent!' : 'Failed to Send',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    }
  });

  // Send lead alert
  const leadAlertMutation = useMutation({
    mutationFn: () => apiRequest('/api/whatsapp/send-lead-alert', {
      method: 'POST',
      body: {
        leadData: {
          clientName: 'Priya & Rahul Shah',
          budget: 3200000,
          eventType: 'Luxury Destination Wedding',
          timeline: '8 months',
          phone: '+91 98765 43210',
          probability: 75
        }
      }
    }),
    onSuccess: (data: any) => {
      toast({
        title: data.success ? 'Lead Alert Sent!' : 'Failed to Send',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
    }
  });

  const handleTestConnection = () => {
    testWhatsAppMutation.mutate(testPhone);
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            WhatsApp Business API
          </CardTitle>
          <CardDescription>
            Professional WhatsApp integration for business communications and automated notifications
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

          <div className="space-y-2">
            <Label htmlFor="testPhone">Test Phone Number (optional)</Label>
            <Input
              id="testPhone"
              type="tel"
              placeholder="+91 98765 43210"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
            />
          </div>

          <Button 
            onClick={handleTestConnection}
            disabled={testWhatsAppMutation.isPending}
            className="w-full"
          >
            {testWhatsAppMutation.isPending ? 'Testing Connection...' : 'Test WhatsApp Connection'}
          </Button>

          {testStatus === 'error' && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                WhatsApp API not configured. Add WHATSAPP_API_KEY and WHATSAPP_PHONE_NUMBER_ID to environment variables.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Business Communication Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Business Notifications
          </CardTitle>
          <CardDescription>
            Automated business updates and strategic communications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              onClick={() => morningBriefMutation.mutate()}
              disabled={morningBriefMutation.isPending}
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
            >
              <Calendar className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Morning Brief</div>
                <div className="text-sm text-muted-foreground">Daily strategic overview with ritual alignment</div>
              </div>
            </Button>

            <Button
              onClick={() => dailyDigestMutation.mutate()}
              disabled={dailyDigestMutation.isPending}
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
            >
              <BarChart3 className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Daily Digest</div>
                <div className="text-sm text-muted-foreground">Business metrics and performance summary</div>
              </div>
            </Button>

            <Button
              onClick={() => weeklyReportMutation.mutate()}
              disabled={weeklyReportMutation.isPending}
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
            >
              <TrendingUp className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Weekly Report</div>
                <div className="text-sm text-muted-foreground">Comprehensive business performance analysis</div>
              </div>
            </Button>

            <Button
              onClick={() => leadAlertMutation.mutate()}
              disabled={leadAlertMutation.isPending}
              variant="outline"
              className="flex items-center gap-2 h-auto p-4"
            >
              <Users className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">Lead Alert</div>
                <div className="text-sm text-muted-foreground">New prospect notification with details</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Integration Features */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Advanced Features
          </CardTitle>
          <CardDescription>
            Professional business communication capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Business messaging</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Rich media support</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Template messages</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Delivery confirmations</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Analytics tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Automated workflows</span>
              </div>
            </div>

            <Alert>
              <Settings className="h-4 w-4" />
              <AlertDescription>
                <strong>Professional Setup:</strong> WhatsApp Business API provides enterprise-grade messaging with official business verification, advanced analytics, and unlimited messaging capabilities.
              </AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}