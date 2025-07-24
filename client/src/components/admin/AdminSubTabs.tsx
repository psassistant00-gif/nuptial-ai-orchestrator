import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  Calendar, 
  MessageSquare, 
  TrendingUp, 
  Target, 
  Brain, 
  Plus,
  Instagram,
  Linkedin,
  Youtube,
  Camera,
  Eye,
  CheckCircle,
  Clock,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

interface AIsuggestion {
  id: string;
  type: 'follow-up' | 'negotiation' | 'strategy';
  content: string;
  confidence: number;
  context: string;
}

interface PRCampaign {
  id: string;
  type: 'Reel' | 'Carousel' | 'Story' | 'Post';
  status: 'Planned' | 'Posted' | 'In-Review' | 'Scheduled';
  platform: 'Instagram' | 'LinkedIn' | 'YouTube' | 'Pinterest';
  caption: string;
  postedDate?: string;
  nextStep: string;
}

export function AdminSubTabs() {
  const [activeClientId, setActiveClientId] = useState<string>('');
  const [followUpText, setFollowUpText] = useState('');
  const [aiSuggestions, setAISuggestions] = useState<AIsuggestion[]>([]);
  const [prCampaigns, setPRCampaigns] = useState<PRCampaign[]>([
    {
      id: '1',
      type: 'Reel',
      status: 'Posted',
      platform: 'Instagram',
      caption: 'Behind the scenes: Luxury wedding setup at Udaipur Palace',
      postedDate: '2025-07-24',
      nextStep: 'Monitor engagement and respond to comments'
    },
    {
      id: '2', 
      type: 'Carousel',
      status: 'In-Review',
      platform: 'LinkedIn',
      caption: 'PSPL Weddings: Transforming destination wedding dreams into reality',
      nextStep: 'Approval from CEO, then schedule posting'
    }
  ]);
  const { toast } = useToast();

  const generateAISuggestion = () => {
    const suggestions = [
      {
        id: 'ai_' + Date.now(),
        type: 'follow-up' as const,
        content: "Based on client\'s 3-day silence, suggest: 'Hi [Client], hope you're doing well! Just wanted to check if you had any questions about our Udaipur proposal. We have a special rate valid until month-end.'",
        confidence: 87,
        context: 'Client viewed proposal 3 days ago, no response'
      },
      {
        id: 'ai_' + Date.now() + 1,
        type: 'negotiation' as const,
        content: "Client mentioned budget concerns. Counter-strategy: Offer Phase 1 (Mehendi + Sangeet) as starter package at 60% cost to build trust, then upsell Phase 2 (Wedding + Reception).",
        confidence: 92,
        context: 'Budget objection detected in last conversation'
      },
      {
        id: 'ai_' + Date.now() + 2,
        type: 'strategy' as const,
        content: "Client\'s LinkedIn shows recent promotion. Perfect timing to suggest premium venue upgrade. Mention 'celebration of success' angle in next message.",
        confidence: 78,
        context: 'Social media intelligence'
      }
    ];
    
    setAISuggestions(suggestions);
    toast({
      title: "AI Suggestions Generated",
      description: "3 strategic recommendations based on client data",
    });
  };

  const addPRCampaign = () => {
    const newCampaign: PRCampaign = {
      id: 'pr_' + Date.now(),
      type: 'Reel',
      status: 'Planned',
      platform: 'Instagram',
      caption: '',
      nextStep: 'Create content and schedule posting'
    };
    setPRCampaigns([...prCampaigns, newCampaign]);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="client-intel" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="client-intel" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Client Intel
          </TabsTrigger>
          <TabsTrigger value="follow-up" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Auto Follow-Up
          </TabsTrigger>
          <TabsTrigger value="pr-marketing" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            PR & Marketing
          </TabsTrigger>
          <TabsTrigger value="ai-strategy" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            AI Strategy
          </TabsTrigger>
        </TabsList>

        {/* Client Intel Tab */}
        <TabsContent value="client-intel" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Client Intelligence Dashboard
                </span>
                <Button size="sm" className="bg-blue-600 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Client Intel
                </Button>
              </CardTitle>
              <CardDescription>
                ADHD/Dyslexia-friendly client insights and behavioral patterns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Priya & Rajesh</h4>
                      <Badge className="bg-green-100 text-green-800">Hot Lead</Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>💰 Budget: ₹25L | 📍 Goa Beach</div>
                      <div>🧠 Pattern: Responds best to visual mood boards</div>
                      <div>⏰ Last seen: 2 days ago (proposal review)</div>
                      <div>🎯 Next: Send venue photos + pricing</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-yellow-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Aarti & Vikram</h4>
                      <Badge className="bg-yellow-100 text-yellow-800">Warm</Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>💰 Budget: ₹50L | 📍 Udaipur Palace</div>
                      <div>🧠 Pattern: Detail-oriented, needs timeline</div>
                      <div>⏰ Last contact: 5 days ago</div>
                      <div>🎯 Next: Follow-up call scheduled</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Sneha & Arjun</h4>
                      <Badge className="bg-blue-100 text-blue-800">New</Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>💰 Budget: ₹18L | 📍 Kerala Backwaters</div>
                      <div>🧠 Pattern: Quick decisions, WhatsApp preferred</div>
                      <div>⏰ Inquiry: Today</div>
                      <div>🎯 Next: Initial consultation call</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Auto Follow-Up Tab */}
        <TabsContent value="follow-up" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Auto Follow-Up Engine
                </span>
                <Button size="sm" className="bg-purple-600 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Follow-Up Rule
                </Button>
              </CardTitle>
              <CardDescription>
                Automated follow-up templates and AI-suggested next steps
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Follow-Up Composer */}
              <div className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Quick Follow-Up Composer</h4>
                  <Button 
                    onClick={generateAISuggestion}
                    variant="outline" 
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Generate AI Suggestions
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Select Client</label>
                    <Select value={activeClientId} onValueChange={setActiveClientId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose client..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="priya-rajesh">Priya & Rajesh</SelectItem>
                        <SelectItem value="aarti-vikram">Aarti & Vikram</SelectItem>
                        <SelectItem value="sneha-arjun">Sneha & Arjun</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Follow-Up Type</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="proposal-followup">Proposal Follow-Up</SelectItem>
                        <SelectItem value="consultation-reminder">Consultation Reminder</SelectItem>
                        <SelectItem value="payment-reminder">Payment Reminder</SelectItem>
                        <SelectItem value="check-in">General Check-In</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Message</label>
                  <Textarea 
                    value={followUpText}
                    onChange={(e) => setFollowUpText(e.target.value)}
                    placeholder="Type your follow-up message..."
                    className="mt-1"
                  />
                </div>

                <div className="flex gap-2">
                  <Button className="bg-green-600 text-white">
                    Send WhatsApp
                  </Button>
                  <Button variant="outline">
                    Send Email
                  </Button>
                  <Button variant="outline">
                    Schedule Later
                  </Button>
                </div>
              </div>

              {/* AI Suggestions */}
              {aiSuggestions.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-medium">AI-Generated Suggestions</h4>
                  {aiSuggestions.map((suggestion) => (
                    <Card key={suggestion.id} className="border-l-4 border-l-purple-500">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <Badge 
                            variant={suggestion.type === 'follow-up' ? 'default' : 
                                   suggestion.type === 'negotiation' ? 'secondary' : 'outline'}
                          >
                            {suggestion.type.charAt(0).toUpperCase() + suggestion.type.slice(1)}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {suggestion.confidence}% confidence
                          </Badge>
                        </div>
                        <p className="text-sm mb-2">{suggestion.content}</p>
                        <p className="text-xs text-muted-foreground mb-3">{suggestion.context}</p>
                        <Button 
                          size="sm" 
                          onClick={() => setFollowUpText(suggestion.content)}
                          className="mr-2"
                        >
                          Use This
                        </Button>
                        <Button size="sm" variant="outline">
                          Customize
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* PR & Marketing Tab */}
        <TabsContent value="pr-marketing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  PR & Marketing Tracker
                </span>
                <Button 
                  onClick={addPRCampaign}
                  size="sm" 
                  className="bg-pink-600 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Campaign
                </Button>
              </CardTitle>
              <CardDescription>
                Social media campaigns, PR mentions, and content pipeline
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Social Media Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Instagram className="w-8 h-8 mx-auto mb-2 text-pink-600" />
                    <div className="text-2xl font-bold">12.5K</div>
                    <div className="text-sm text-muted-foreground">Instagram</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Linkedin className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <div className="text-2xl font-bold">8.2K</div>
                    <div className="text-sm text-muted-foreground">LinkedIn</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Youtube className="w-8 h-8 mx-auto mb-2 text-red-600" />
                    <div className="text-2xl font-bold">3.4K</div>
                    <div className="text-sm text-muted-foreground">YouTube</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <div className="text-2xl font-bold">24.1K</div>
                    <div className="text-sm text-muted-foreground">Total Reach</div>
                  </CardContent>
                </Card>
              </div>

              {/* Campaign List */}
              <div className="space-y-4">
                <h4 className="font-medium">Active Campaigns</h4>
                {prCampaigns.map((campaign) => (
                  <Card key={campaign.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{campaign.type}</Badge>
                          <Badge 
                            variant={campaign.status === 'Posted' ? 'default' : 
                                   campaign.status === 'In-Review' ? 'secondary' : 'outline'}
                          >
                            {campaign.status}
                          </Badge>
                          {campaign.platform === 'Instagram' && <Instagram className="w-4 h-4 text-pink-600" />}
                          {campaign.platform === 'LinkedIn' && <Linkedin className="w-4 h-4 text-blue-600" />}
                          {campaign.platform === 'YouTube' && <Youtube className="w-4 h-4 text-red-600" />}
                        </div>
                        {campaign.postedDate && (
                          <div className="text-sm text-muted-foreground">
                            Posted: {campaign.postedDate}
                          </div>
                        )}
                      </div>
                      
                      <p className="text-sm mb-3">{campaign.caption || 'No caption set'}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-sm">
                          <span className="font-medium">Next Step:</span> {campaign.nextStep}
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">Edit</Button>
                          <Button size="sm" variant="outline">View Analytics</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Strategy Tab */}
        <TabsContent value="ai-strategy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                AI Strategy Helper
              </CardTitle>
              <CardDescription>
                MBA-level strategic insights and AI-powered business intelligence
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Strategy Frameworks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Harvard Business Framework</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="border-l-4 border-l-blue-500 pl-4">
                      <h5 className="font-medium">Value Proposition Canvas</h5>
                      <p className="text-sm text-muted-foreground">
                        Luxury + Convenience + Cultural Authenticity = PSPL Unique Position
                      </p>
                    </div>
                    <div className="border-l-4 border-l-green-500 pl-4">
                      <h5 className="font-medium">Customer Segmentation</h5>
                      <p className="text-sm text-muted-foreground">
                        NRI diaspora + Affluent millennials + Traditional families
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">INSEAD Growth Strategy</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="border-l-4 border-l-purple-500 pl-4">
                      <h5 className="font-medium">Blue Ocean Strategy</h5>
                      <p className="text-sm text-muted-foreground">
                        Create uncontested market: Tech-enabled traditional weddings
                      </p>
                    </div>
                    <div className="border-l-4 border-l-orange-500 pl-4">
                      <h5 className="font-medium">Platform Economics</h5>
                      <p className="text-sm text-muted-foreground">
                        Network effects: Vendors + Clients + Venues ecosystem
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button className="h-20 flex flex-col items-center justify-center">
                  <Target className="w-6 h-6 mb-2" />
                  <span>Generate Client Strategy</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                  <TrendingUp className="w-6 h-6 mb-2" />
                  <span>Market Analysis</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                  <Brain className="w-6 h-6 mb-2" />
                  <span>Competitive Intel</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}