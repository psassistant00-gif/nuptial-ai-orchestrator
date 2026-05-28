// @ts-nocheck
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, ExternalLink, CheckCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

export default function TelegramSetup() {
  const [tokens, setTokens] = useState({
    ceo: '',
    team: '',
    client: '',
    ceoChatId: '',
    teamGroupId: '',
    appBaseUrl: 'https://0198a11a-b418-4aa7-a2dd-af80cf6f775b-00-2anv2jiezi63h.janeway.replit.dev',
    jwtSecret: ''
  });

  const [savedTokens, setSavedTokens] = useState<string[]>([]);

  // Check current Telegram status
  const { data: telegramHealth, refetch } = useQuery({
    queryKey: ['/api/telegram/health'],
    refetchInterval: 10000
  });

  const handleTokenChange = (field: string, value: string) => {
    setTokens(prev => ({ ...prev, [field]: value }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const saveToken = (tokenType: string) => {
    const token = tokens[tokenType as keyof typeof tokens];
    if (token) {
      // In a real implementation, this would save to environment variables
      console.log(`Saving ${tokenType}: ${token}`);
      setSavedTokens(prev => [...prev, tokenType]);
      
      // Show success feedback
      setTimeout(() => {
        refetch();
      }, 1000);
    }
  };

  const webhookUrls = {
    ceo: `${tokens.appBaseUrl}/api/telegram/webhook/ceo`,
    team: `${tokens.appBaseUrl}/api/telegram/webhook/team`,
    client: `${tokens.appBaseUrl}/api/telegram/webhook/client`
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Telegram Bot Setup</h1>
        <Badge variant={(telegramHealth as any)?.ok ? 'default' : 'secondary'}>
          Status: {(telegramHealth as any)?.activeBots?.length || 0} Active Bots
        </Badge>
      </div>

      <Alert>
        <AlertDescription>
          <strong>Instructions:</strong> Create your bots with @BotFather on Telegram, then input the tokens below. 
          After saving, set the webhook URLs for each bot.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="tokens" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="tokens">Bot Tokens</TabsTrigger>
          <TabsTrigger value="webhooks">Webhook Setup</TabsTrigger>
          <TabsTrigger value="instructions">Setup Guide</TabsTrigger>
        </TabsList>

        <TabsContent value="tokens" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* CEO Bot */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  🎩 CEO Bot
                  {savedTokens.includes('ceo') && <CheckCircle className="w-4 h-4 text-green-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="ceo-token">Bot Token</Label>
                  <div className="flex gap-2">
                    <Input
                      id="ceo-token"
                      type="password"
                      placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                      value={tokens.ceo}
                      onChange={(e) => handleTokenChange('ceo', e.target.value)}
                    />
                    <Button 
                      onClick={() => saveToken('ceo')}
                      disabled={!tokens.ceo}
                    >
                      Save
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="ceo-chat">CEO Chat ID (optional)</Label>
                  <Input
                    id="ceo-chat"
                    placeholder="Will be auto-detected"
                    value={tokens.ceoChatId}
                    onChange={(e) => handleTokenChange('ceoChatId', e.target.value)}
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Personal assistant for CEO with task management and daily briefs
                </div>
              </CardContent>
            </Card>

            {/* Team Bot */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  👥 Team Bot
                  {savedTokens.includes('team') && <CheckCircle className="w-4 h-4 text-green-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="team-token">Bot Token</Label>
                  <div className="flex gap-2">
                    <Input
                      id="team-token"
                      type="password"
                      placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                      value={tokens.team}
                      onChange={(e) => handleTokenChange('team', e.target.value)}
                    />
                    <Button 
                      onClick={() => saveToken('team')}
                      disabled={!tokens.team}
                    >
                      Save
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="team-group">Team Group ID (optional)</Label>
                  <Input
                    id="team-group"
                    placeholder="Will be auto-detected"
                    value={tokens.teamGroupId}
                    onChange={(e) => handleTokenChange('teamGroupId', e.target.value)}
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  Team coordination with task assignments and standups
                </div>
              </CardContent>
            </Card>

            {/* Client Bot */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  👑 Client Bot
                  {savedTokens.includes('client') && <CheckCircle className="w-4 h-4 text-green-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="client-token">Bot Token</Label>
                  <div className="flex gap-2">
                    <Input
                      id="client-token"
                      type="password"
                      placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                      value={tokens.client}
                      onChange={(e) => handleTokenChange('client', e.target.value)}
                    />
                    <Button 
                      onClick={() => saveToken('client')}
                      disabled={!tokens.client}
                    >
                      Save
                    </Button>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Customer-facing bot for RSVP, timeline, and support
                </div>
              </CardContent>
            </Card>

            {/* System Configuration */}
            <Card>
              <CardHeader>
                <CardTitle>System Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="app-url">App Base URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="app-url"
                      value={tokens.appBaseUrl}
                      onChange={(e) => handleTokenChange('appBaseUrl', e.target.value)}
                    />
                    <Button variant="outline" onClick={() => copyToClipboard(tokens.appBaseUrl)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="jwt-secret">JWT Secret</Label>
                  <Input
                    id="jwt-secret"
                    type="password"
                    placeholder="your_secure_random_string"
                    value={tokens.jwtSecret}
                    onChange={(e) => handleTokenChange('jwtSecret', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          <Alert>
            <AlertDescription>
              After creating your bots and saving tokens, set these webhook URLs for each bot using the Telegram Bot API.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            {Object.entries(webhookUrls).map(([botType, url]) => (
              <Card key={botType}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {botType.toUpperCase()} Bot Webhook
                    <Button variant="outline" onClick={() => copyToClipboard(url)}>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy URL
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-3 rounded-md font-mono text-sm break-all">
                    {url}
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Set this webhook URL using: 
                    <code className="ml-1 bg-muted px-1 rounded">
                      https://api.telegram.org/bot{'{TOKEN}'}/setWebhook?url={url}
                    </code>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Test Webhooks</CardTitle>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full" 
                onClick={() => {
                  // Test webhook setup
                  fetch('/api/telegram/set-webhooks', { method: 'POST' })
                    .then(res => res.json())
                    .then(data => console.log('Webhook setup result:', data));
                }}
              >
                Set All Webhooks Automatically
              </Button>
              <div className="mt-2 text-sm text-muted-foreground">
                This will automatically set webhook URLs for all configured bots
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="instructions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Step-by-Step Setup Guide</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                  <div>
                    <h4 className="font-semibold">Create Telegram Bots</h4>
                    <p className="text-sm text-muted-foreground">
                      Open Telegram and message @BotFather. Use /newbot command to create 3 bots:
                    </p>
                    <ul className="text-sm text-muted-foreground ml-4 mt-1">
                      <li>• PSPL CEO Assistant</li>
                      <li>• PSPL Team Bot</li>
                      <li>• PSPL Client Support</li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                  <div>
                    <h4 className="font-semibold">Copy Bot Tokens</h4>
                    <p className="text-sm text-muted-foreground">
                      @BotFather will give you a token for each bot. Copy and paste them in the "Bot Tokens" tab above.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                  <div>
                    <h4 className="font-semibold">Set Webhook URLs</h4>
                    <p className="text-sm text-muted-foreground">
                      Use the "Webhook Setup" tab to set the webhook URLs for each bot, or click "Set All Webhooks Automatically".
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                  <div>
                    <h4 className="font-semibold">Test Your Bots</h4>
                    <p className="text-sm text-muted-foreground">
                      Start a chat with each bot and send /start to test the connection.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">✓</div>
                  <div>
                    <h4 className="font-semibold">Ready!</h4>
                    <p className="text-sm text-muted-foreground">
                      Your Telegram integration is now active. Check the Admin Logs page to monitor bot activity.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bot Commands Reference</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">🎩 CEO Bot</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>/brief - Daily overview</li>
                    <li>/addtask - Create task</li>
                    <li>/remindme - Set reminder</li>
                    <li>/done - Mark complete</li>
                    <li>/leads - Pipeline view</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">👥 Team Bot</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>/standup - Team check-in</li>
                    <li>/assign - Assign tasks</li>
                    <li>/due - Today's tasks</li>
                    <li>/overdue - Late items</li>
                    <li>/status - Team metrics</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">👑 Client Bot</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>/rsvp - Confirm attendance</li>
                    <li>/timeline - Event schedule</li>
                    <li>/contact - Get support</li>
                    <li>/venue - Location info</li>
                    <li>/menu - Dining options</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}