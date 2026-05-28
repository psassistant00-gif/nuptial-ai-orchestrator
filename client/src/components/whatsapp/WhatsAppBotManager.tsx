// @ts-nocheck
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  MessageSquare, 
  Send, 
  User,
  Users,
  Bot,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings,
  Phone,
  Calendar,
  Zap
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface Conversation {
  id: string;
  context: 'personal' | 'team' | 'client';
  participant: string;
  lastMessage: string;
  timestamp: string;
  messageCount: number;
}

export function WhatsAppBotManager() {
  const [selectedContext, setSelectedContext] = useState<'personal' | 'team' | 'client'>('personal');
  const [manualMessage, setManualMessage] = useState('');
  const [recipient, setRecipient] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch bot conversations
  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['/api/whatsapp-bot/conversations'],
    refetchInterval: 30000
  });

  // Send manual message
  const sendManualMessageMutation = useMutation({
    mutationFn: (messageData: { recipient: string; message: string; context: string }) =>
      apiRequest('/api/whatsapp-bot/manual-message', {
        method: 'POST',
        body: messageData
      }),
    onSuccess: (data: any) => {
      toast({
        title: data.success ? 'Message Sent!' : 'Failed to Send',
        description: data.message,
        variant: data.success ? 'default' : 'destructive',
      });
      setManualMessage('');
      queryClient.invalidateQueries({ queryKey: ['/api/whatsapp-bot/conversations'] });
    }
  });

  const handleSendManualMessage = () => {
    if (!manualMessage.trim() || !recipient.trim()) return;
    
    sendManualMessageMutation.mutate({
      recipient,
      message: manualMessage,
      context: selectedContext
    });
  };

  const getContextIcon = (context: string) => {
    switch (context) {
      case 'personal': return <User className="w-4 h-4" />;
      case 'team': return <Users className="w-4 h-4" />;
      case 'client': return <MessageSquare className="w-4 h-4" />;
      default: return <Bot className="w-4 h-4" />;
    }
  };

  const getContextColor = (context: string) => {
    switch (context) {
      case 'personal': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'team': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'client': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Bot Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            WhatsApp Bot AI Status
          </CardTitle>
          <CardDescription>
            Unified bot system managing Personal Assistant, Team Bot, and Client Communications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <User className="w-8 h-8 text-purple-600" />
              <div>
                <div className="font-medium text-purple-900">Personal Assistant</div>
                <div className="text-sm text-purple-600">1:1 Chat with Pankhury</div>
                <Badge variant="outline" className="mt-1">Active</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <div className="font-medium text-blue-900">Team Bot</div>
                <div className="text-sm text-blue-600">PSPL Internal Group</div>
                <Badge variant="outline" className="mt-1">Active</Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
              <MessageSquare className="w-8 h-8 text-green-600" />
              <div>
                <div className="font-medium text-green-900">Client Bot</div>
                <div className="text-sm text-green-600">Client Groups</div>
                <Badge variant="outline" className="mt-1">Ready</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bot Management Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Bot Conversations & Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedContext} onValueChange={(value: any) => setSelectedContext(value)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="personal" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Personal
              </TabsTrigger>
              <TabsTrigger value="team" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Team
              </TabsTrigger>
              <TabsTrigger value="client" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Client
              </TabsTrigger>
            </TabsList>

            {/* Personal Assistant Tab */}
            <TabsContent value="personal" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Personal Assistant Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Personal reminders & deadlines</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Task check-ins & auto-logging</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Google Calendar sync</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Morning ritual & daily brief</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Custom commands: /moodboard, /deck, /aiidea</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Commands Available</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 text-xs font-mono">
                    <div>• "Remind me to [task] at [time]"</div>
                    <div>• "Mark [task] as done"</div>
                    <div>• "What's pending today?"</div>
                    <div>• "Sync with Calendar"</div>
                    <div>• "Brief me"</div>
                    <div>• "/moodboard" - Wedding moodboard</div>
                    <div>• "/deck" - Presentation builder</div>
                    <div>• "/aiidea" - AI idea generator</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Team Bot Tab */}
            <TabsContent value="team" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Team Bot Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Daily standup summaries</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Task assignment with @tagging</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>CRM & Google Sheet sync</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Team reminders & due dates</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Weekly review generator</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Team Commands</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 text-xs font-mono">
                    <div>• "@AI brief" - Team status</div>
                    <div>• "@AI assign task [task] to [member]"</div>
                    <div>• "@AI status" - Current overview</div>
                    <div>• "@AI deadline for [task] is [date]"</div>
                    <div>• "@AI standup" - Daily standup</div>
                    <div>• "@AI weekly review" - Week summary</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Client Bot Tab */}
            <TabsContent value="client" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Client Bot Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Gentle client nudges</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>RSVP summary reports</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Vendor update messages</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Predefined templates</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-600" />
                      <span>Auto-forward complex queries</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Template Messages</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 text-xs">
                    <div>• Welcome & onboarding messages</div>
                    <div>• RSVP confirmation requests</div>
                    <div>• Payment reminder templates</div>
                    <div>• Venue & vendor updates</div>
                    <div>• Timeline & milestone alerts</div>
                    <div>• Emergency planner notifications</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Recent Conversations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Recent Bot Conversations
          </CardTitle>
          <CardDescription>Read-only logs of bot interactions across all contexts</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading conversations...</div>
          ) : (
            <div className="space-y-3">
              {conversations.map((conv: Conversation) => (
                <div key={conv.id} className={`flex items-center justify-between p-3 rounded-lg border ${getContextColor(conv.context)}`}>
                  <div className="flex items-center gap-3">
                    {getContextIcon(conv.context)}
                    <div>
                      <div className="font-medium">{conv.participant}</div>
                      <div className="text-sm opacity-80">"{conv.lastMessage}"</div>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="flex items-center gap-1 mb-1">
                      <MessageSquare className="w-3 h-3" />
                      <span>{conv.messageCount}</span>
                    </div>
                    <div className="opacity-60">
                      {formatDistanceToNow(new Date(conv.timestamp), { addSuffix: true })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manual Message Sender */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send Manual Message
          </CardTitle>
          <CardDescription>Send direct messages via WhatsApp Bot</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="recipient">Recipient Phone Number</Label>
              <Input
                id="recipient"
                type="tel"
                placeholder="+91 98765 43210"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="context">Message Context</Label>
              <Select value={selectedContext} onValueChange={setSelectedContext}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal Assistant</SelectItem>
                  <SelectItem value="team">Team Bot</SelectItem>
                  <SelectItem value="client">Client Bot</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Enter your message..."
              value={manualMessage}
              onChange={(e) => setManualMessage(e.target.value)}
              className="min-h-[100px]"
            />
          </div>

          <Button 
            onClick={handleSendManualMessage}
            disabled={!manualMessage.trim() || !recipient.trim() || sendManualMessageMutation.isPending}
            className="w-full"
          >
            {sendManualMessageMutation.isPending ? 'Sending...' : 'Send Message via WhatsApp Bot'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}