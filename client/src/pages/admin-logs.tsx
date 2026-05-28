// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

interface TelegramLog {
  id: string;
  timestamp: Date;
  botType: 'ceo' | 'team' | 'client';
  chatId: string;
  username: string;
  command: string;
  message: string;
  response: string;
  status: 'success' | 'error';
}

interface Reminder {
  id: string;
  title: string;
  scheduledFor: Date;
  status: 'pending' | 'sent' | 'completed' | 'snoozed';
  snoozeCount: number;
  botType: string;
}

interface RedFlag {
  type: string;
  severity: 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  data: any;
}

export default function AdminLogs() {
  const [enabledBots, setEnabledBots] = useState({
    ceo: true,
    team: true,
    client: true
  });

  // Fetch Telegram health status
  const { data: telegramHealth } = useQuery({
    queryKey: ['/api/telegram/health'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Mock data for demo purposes (in production, these would come from real APIs)
  const [telegramLogs] = useState<TelegramLog[]>([
    {
      id: '1',
      timestamp: new Date(),
      botType: 'ceo',
      chatId: '123456789',
      username: 'ceo_user',
      command: '/brief',
      message: '/brief',
      response: 'Daily brief sent with 5 pending tasks and 3 hot leads',
      status: 'success'
    },
    {
      id: '2',
      timestamp: dayjs().subtract(10, 'minutes').toDate(),
      botType: 'team',
      chatId: '987654321',
      username: 'team_member',
      command: '/assign',
      message: '/assign @riya Get decorator quotes tomorrow',
      response: 'Task assigned to @riya successfully',
      status: 'success'
    },
    {
      id: '3',
      timestamp: dayjs().subtract(25, 'minutes').toDate(),
      botType: 'client',
      chatId: '456789123',
      username: 'client_guest',
      command: '/rsvp',
      message: '/rsvp 2 vegetarian',
      response: 'RSVP confirmed for 2 guests with vegetarian preferences',
      status: 'success'
    }
  ]);

  const [reminders] = useState<Reminder[]>([
    {
      id: '1',
      title: 'Call Sharma family about venue confirmation',
      scheduledFor: dayjs().add(2, 'hours').toDate(),
      status: 'pending',
      snoozeCount: 0,
      botType: 'ceo'
    },
    {
      id: '2',
      title: 'Review vendor contracts',
      scheduledFor: dayjs().add(6, 'hours').toDate(),
      status: 'pending',
      snoozeCount: 1,
      botType: 'team'
    },
    {
      id: '3',
      title: 'Follow up on catering requirements',
      scheduledFor: dayjs().subtract(4, 'hours').toDate(),
      status: 'sent',
      snoozeCount: 3,
      botType: 'ceo'
    }
  ]);

  const [redFlags] = useState<RedFlag[]>([
    {
      type: 'excessive_snoozing',
      severity: 'high',
      description: 'Task "Follow up on catering requirements" has been snoozed 3 times',
      timestamp: dayjs().subtract(30, 'minutes').toDate(),
      data: { taskId: '3', snoozeCount: 3 }
    },
    {
      type: 'severely_overdue',
      severity: 'critical',
      description: 'Task overdue by 72+ hours: "Finalize guest list"',
      timestamp: dayjs().subtract(1, 'hour').toDate(),
      data: { taskId: '4', hoursOverdue: 84 }
    }
  ]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'default';
      case 'error': return 'destructive';
      case 'pending': return 'secondary';
      case 'sent': return 'outline';
      case 'completed': return 'default';
      default: return 'outline';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Admin Command Center</h1>
        <div className="flex gap-4">
          <Badge variant={telegramHealth?.ok ? 'default' : 'destructive'}>
            Telegram Status: {telegramHealth?.ok ? 'Operational' : 'Offline'}
          </Badge>
          <Badge variant="outline">
            Active Bots: {telegramHealth?.activeBots?.length || 0}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="logs">Live Feed</TabsTrigger>
          <TabsTrigger value="reminders">Reminders</TabsTrigger>
          <TabsTrigger value="flags">Red Flags</TabsTrigger>
          <TabsTrigger value="controls">Bot Controls</TabsTrigger>
        </TabsList>

        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📨 Live Telegram Feed
                <Badge variant="outline">Last 100 entries</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {telegramLogs.map((log) => (
                    <div key={log.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{log.botType.toUpperCase()}</Badge>
                          <span className="text-sm text-muted-foreground">
                            @{log.username}
                          </span>
                          <Badge variant={getStatusColor(log.status)}>
                            {log.status}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {dayjs(log.timestamp).format('HH:mm:ss')}
                        </span>
                      </div>
                      <div className="text-sm">
                        <strong>Command:</strong> {log.command}
                      </div>
                      <div className="text-sm">
                        <strong>Message:</strong> {log.message}
                      </div>
                      <div className="text-sm text-green-600">
                        <strong>Response:</strong> {log.response}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reminders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                ⏰ Reminders Queue
                <Badge variant="outline">Next 24 hours</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reminders.map((reminder) => (
                  <div key={reminder.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{reminder.botType.toUpperCase()}</Badge>
                        <Badge variant={getStatusColor(reminder.status)}>
                          {reminder.status}
                        </Badge>
                        {reminder.snoozeCount > 0 && (
                          <Badge variant="secondary">
                            Snoozed {reminder.snoozeCount}x
                          </Badge>
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {dayjs(reminder.scheduledFor).format('MMM DD, h:mm A')}
                      </span>
                    </div>
                    <div className="text-sm">
                      <strong>Task:</strong> {reminder.title}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        Complete
                      </Button>
                      <Button size="sm" variant="outline">
                        Snooze 24h
                      </Button>
                      <Button size="sm" variant="outline">
                        Send Now
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="flags" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🚨 Red Flags
                <Badge variant="destructive">{redFlags.length} active</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {redFlags.map((flag, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-2 border-red-200 bg-red-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={getSeverityColor(flag.severity)}>
                          {flag.severity.toUpperCase()}
                        </Badge>
                        <span className="text-sm font-medium">{flag.type.replace('_', ' ')}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {dayjs(flag.timestamp).format('MMM DD, h:mm A')}
                      </span>
                    </div>
                    <div className="text-sm text-red-700">
                      {flag.description}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        Investigate
                      </Button>
                      <Button size="sm" variant="outline">
                        Escalate
                      </Button>
                      <Button size="sm" variant="outline">
                        Dismiss
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="controls" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  🎩 CEO Bot
                  <Badge variant={enabledBots.ceo ? 'default' : 'secondary'}>
                    {enabledBots.ceo ? 'Active' : 'Disabled'}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Enable CEO Bot</span>
                  <Switch
                    checked={enabledBots.ceo}
                    onCheckedChange={(checked) =>
                      setEnabledBots(prev => ({ ...prev, ceo: checked }))
                    }
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Personal assistant for CEO with task management, reminders, and daily briefs.
                </div>
                <div className="space-y-2">
                  <div className="text-xs">
                    <strong>Token:</strong> {telegramHealth?.environment?.hasTokens?.ceo ? '✅ Set' : '❌ Missing'}
                  </div>
                  <div className="text-xs">
                    <strong>Chat ID:</strong> {telegramHealth?.environment?.hasChatIds?.ceo ? '✅ Set' : '❌ Missing'}
                  </div>
                </div>
                <Button size="sm" className="w-full">
                  Test Connection
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  👥 Team Bot
                  <Badge variant={enabledBots.team ? 'default' : 'secondary'}>
                    {enabledBots.team ? 'Active' : 'Disabled'}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Enable Team Bot</span>
                  <Switch
                    checked={enabledBots.team}
                    onCheckedChange={(checked) =>
                      setEnabledBots(prev => ({ ...prev, team: checked }))
                    }
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Team coordination with task assignments, standups, and status updates.
                </div>
                <div className="space-y-2">
                  <div className="text-xs">
                    <strong>Token:</strong> {telegramHealth?.environment?.hasTokens?.team ? '✅ Set' : '❌ Missing'}
                  </div>
                  <div className="text-xs">
                    <strong>Group ID:</strong> {telegramHealth?.environment?.hasChatIds?.team ? '✅ Set' : '❌ Missing'}
                  </div>
                </div>
                <Button size="sm" className="w-full">
                  Test Connection
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  👑 Client Bot
                  <Badge variant={enabledBots.client ? 'default' : 'secondary'}>
                    {enabledBots.client ? 'Active' : 'Disabled'}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Enable Client Bot</span>
                  <Switch
                    checked={enabledBots.client}
                    onCheckedChange={(checked) =>
                      setEnabledBots(prev => ({ ...prev, client: checked }))
                    }
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Customer-facing bot for RSVP, timeline, documents, and support.
                </div>
                <div className="space-y-2">
                  <div className="text-xs">
                    <strong>Token:</strong> {telegramHealth?.environment?.hasTokens?.client ? '✅ Set' : '❌ Missing'}
                  </div>
                  <div className="text-xs">
                    <strong>Chat ID:</strong> Not required (public bot)
                  </div>
                </div>
                <Button size="sm" className="w-full">
                  Test Connection
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {telegramLogs.filter(l => l.status === 'success').length}
                  </div>
                  <div className="text-sm text-muted-foreground">Successful Commands</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {reminders.filter(r => r.status === 'pending').length}
                  </div>
                  <div className="text-sm text-muted-foreground">Pending Reminders</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {redFlags.filter(f => f.severity === 'critical').length}
                  </div>
                  <div className="text-sm text-muted-foreground">Critical Flags</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {Object.values(enabledBots).filter(Boolean).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Active Bots</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}