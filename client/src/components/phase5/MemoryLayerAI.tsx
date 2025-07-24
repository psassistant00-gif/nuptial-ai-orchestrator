import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { AddButton } from '@/components/shared/AddButton';
import { 
  Brain, 
  Database, 
  Lightbulb, 
  Target, 
  User, 
  MessageSquare,
  TrendingUp,
  Settings,
  Star,
  Clock,
  CheckCircle,
  Zap
} from 'lucide-react';

interface ClientMemory {
  id: string;
  clientName: string;
  preferences: {
    communication: 'Formal' | 'Casual' | 'Luxury' | 'Traditional';
    budget: 'Premium' | 'Luxury' | 'Ultra-Luxury';
    style: 'Royal' | 'Modern' | 'Traditional' | 'Fusion' | 'Destination';
    priorities: string[];
    concerns: string[];
    timeline: 'Flexible' | 'Fixed' | 'Urgent';
  };
  interactions: ClientInteraction[];
  aiInsights: AIInsight[];
  lastUpdated: string;
  memoryScore: number;
}

interface ClientInteraction {
  id: string;
  date: string;
  type: 'Call' | 'Email' | 'WhatsApp' | 'Meeting' | 'Proposal';
  summary: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  keyPoints: string[];
  nextActions: string[];
}

interface AIInsight {
  id: string;
  category: 'Preference' | 'Behavior' | 'Decision Pattern' | 'Risk Factor' | 'Opportunity';
  insight: string;
  confidence: number;
  actionable: boolean;
  source: string;
  createdAt: string;
}

interface AIPersonalization {
  id: string;
  name: string;
  description: string;
  rules: PersonalizationRule[];
  active: boolean;
  performance: {
    triggeredCount: number;
    successRate: number;
    clientSatisfaction: number;
  };
}

interface PersonalizationRule {
  id: string;
  trigger: string;
  condition: string;
  action: string;
  priority: number;
}

export function MemoryLayerAI() {
  const [activeTab, setActiveTab] = useState('memory');
  const [selectedClient, setSelectedClient] = useState<ClientMemory | null>(null);

  const [clientMemories] = useState<ClientMemory[]>([
    {
      id: '1',
      clientName: 'Priya & Rajesh Kumar',
      preferences: {
        communication: 'Luxury',
        budget: 'Ultra-Luxury',
        style: 'Royal',
        priorities: ['Palace Venue', 'Traditional Ceremonies', 'Guest Comfort', 'Photography'],
        concerns: ['Weather Backup', 'Vendor Coordination', 'Timeline Management'],
        timeline: 'Fixed'
      },
      interactions: [
        {
          id: '1',
          date: '2025-07-24',
          type: 'Meeting',
          summary: 'Initial consultation focused on royal palace venues and traditional ceremony requirements',
          sentiment: 'Positive',
          keyPoints: [
            'Interested in Jaipur City Palace',
            'Wants 500+ guest capacity',
            'Traditional Rajasthani theme preferred',
            'Budget not a primary concern'
          ],
          nextActions: [
            'Send palace venue portfolio',
            'Arrange site visit to Jaipur',
            'Prepare detailed timeline'
          ]
        },
        {
          id: '2',
          date: '2025-07-22',
          type: 'WhatsApp',
          summary: 'Follow-up on venue options, expressed urgency about booking',
          sentiment: 'Positive',
          keyPoints: [
            'Eager to secure venue',
            'Mentioned competitor offers',
            'Wants exclusive booking rights'
          ],
          nextActions: [
            'Send exclusive venue contract',
            'Schedule urgent follow-up call'
          ]
        }
      ],
      aiInsights: [
        {
          id: '1',
          category: 'Behavior',
          insight: 'Client makes decisions quickly when presented with premium options',
          confidence: 92,
          actionable: true,
          source: 'Communication Pattern Analysis',
          createdAt: '2025-07-24'
        },
        {
          id: '2',
          category: 'Preference',
          insight: 'Shows strong preference for traditional elements with modern amenities',
          confidence: 88,
          actionable: true,
          source: 'Conversation Analysis',
          createdAt: '2025-07-23'
        },
        {
          id: '3',
          category: 'Opportunity',
          insight: 'Likely to purchase additional luxury services if presented properly',
          confidence: 85,
          actionable: true,
          source: 'Budget Analysis & Behavior',
          createdAt: '2025-07-22'
        }
      ],
      lastUpdated: '2025-07-24T15:30:00Z',
      memoryScore: 94
    },
    {
      id: '2',
      clientName: 'Aarti & Vikram Singh',
      preferences: {
        communication: 'Casual',
        budget: 'Luxury',
        style: 'Destination',
        priorities: ['Scenic Location', 'Photography', 'Guest Experience', 'Unique Venues'],
        concerns: ['Travel Logistics', 'Local Regulations', 'Weather'],
        timeline: 'Flexible'
      },
      interactions: [
        {
          id: '3',
          date: '2025-07-23',
          type: 'Call',
          summary: 'Discussed beach destination options, particularly interested in Goa and Kerala',
          sentiment: 'Positive',
          keyPoints: [
            'Prefers beach ceremonies',
            'Wants intimate gathering (150 guests)',
            'Looking for February 2026 dates',
            'Photography is top priority'
          ],
          nextActions: [
            'Send beach venue options',
            'Connect with local photographers',
            'Check permit requirements'
          ]
        }
      ],
      aiInsights: [
        {
          id: '4',
          category: 'Decision Pattern',
          insight: 'Takes time to research and compare options before deciding',
          confidence: 79,
          actionable: true,
          source: 'Timeline Analysis',
          createdAt: '2025-07-23'
        }
      ],
      lastUpdated: '2025-07-23T14:20:00Z',
      memoryScore: 76
    }
  ]);

  const [personalizations] = useState<AIPersonalization[]>([
    {
      id: '1',
      name: 'Luxury Communication Style',
      description: 'Automatically adjusts communication tone and vocabulary for ultra-luxury clients',
      rules: [
        {
          id: '1',
          trigger: 'client_budget_ultra_luxury',
          condition: 'budget >= 5000000',
          action: 'use_luxury_language_template',
          priority: 1
        },
        {
          id: '2',
          trigger: 'royal_preference_detected',
          condition: 'style == "Royal"',
          action: 'emphasize_exclusivity_heritage',
          priority: 2
        }
      ],
      active: true,
      performance: {
        triggeredCount: 23,
        successRate: 91,
        clientSatisfaction: 94
      }
    },
    {
      id: '2',
      name: 'Decision Speed Optimizer',
      description: 'Adapts follow-up timing based on client decision-making patterns',
      rules: [
        {
          id: '3',
          trigger: 'quick_decision_maker',
          condition: 'avg_decision_time < 3_days',
          action: 'send_immediate_followup',
          priority: 1
        },
        {
          id: '4',
          trigger: 'research_heavy_client',
          condition: 'multiple_comparisons_requested',
          action: 'provide_detailed_comparisons',
          priority: 2
        }
      ],
      active: true,
      performance: {
        triggeredCount: 45,
        successRate: 87,
        clientSatisfaction: 89
      }
    }
  ]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Preference': return 'bg-blue-100 text-blue-800';
      case 'Behavior': return 'bg-green-100 text-green-800';
      case 'Decision Pattern': return 'bg-purple-100 text-purple-800';
      case 'Risk Factor': return 'bg-red-100 text-red-800';
      case 'Opportunity': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'Positive': return 'bg-green-100 text-green-800';
      case 'Neutral': return 'bg-gray-100 text-gray-800';
      case 'Negative': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Memory Layer & AI Suggestions</h2>
          <p className="text-gray-600">JSON-style preference memory system for personalized AI interactions</p>
        </div>
        <div className="flex gap-2">
          <AddButton
            label="Add Memory"
            onClick={() => console.log('Add memory')}
            className="bg-blue-600 text-white"
            icon={<Brain className="w-4 h-4" />}
          />
          <AddButton
            label="Train AI"
            onClick={() => console.log('Train AI')}
            variant="outline"
            icon={<Zap className="w-4 h-4" />}
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="memory">Client Memory</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="personalization">Personalization</TabsTrigger>
          <TabsTrigger value="analytics">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="memory" className="space-y-6">
          {/* Client Memory Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {clientMemories.map((memory) => (
              <Card 
                key={memory.id} 
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedClient?.id === memory.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedClient(memory)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{memory.clientName}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-purple-100 text-purple-800">
                        Score: {memory.memoryScore}%
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-blue-100 text-blue-800">
                          {memory.preferences.communication}
                        </Badge>
                        <Badge className="bg-green-100 text-green-800">
                          {memory.preferences.style}
                        </Badge>
                        <Badge className="bg-orange-100 text-orange-800">
                          {memory.preferences.budget}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        {memory.interactions.length} interactions • {memory.aiInsights.length} insights
                      </div>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Memory Score Progress */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Memory Completeness</span>
                      <span className="text-sm text-gray-600">{memory.memoryScore}%</span>
                    </div>
                    <Progress value={memory.memoryScore} className="h-2" />
                  </div>

                  {/* Recent Insights */}
                  <div>
                    <h5 className="text-sm font-medium mb-2">Recent AI Insights</h5>
                    <div className="space-y-2">
                      {memory.aiInsights.slice(0, 2).map((insight) => (
                        <div key={insight.id} className="p-2 bg-gray-50 rounded text-sm">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={getCategoryColor(insight.category)}>
                              {insight.category}
                            </Badge>
                            <span className="text-xs text-gray-500">{insight.confidence}% confidence</span>
                          </div>
                          <p className="text-gray-700">{insight.insight}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Brain className="w-3 h-3 mr-1" />
                      View Full Memory
                    </Button>
                    <Button size="sm" variant="outline">
                      <Settings className="w-3 h-3 mr-1" />
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selected Client Details */}
          {selectedClient && (
            <Card>
              <CardHeader>
                <CardTitle>Client Memory: {selectedClient.clientName}</CardTitle>
                <CardDescription>
                  Comprehensive preference profile and interaction history
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs defaultValue="preferences">
                  <TabsList>
                    <TabsTrigger value="preferences">Preferences</TabsTrigger>
                    <TabsTrigger value="interactions">Interactions</TabsTrigger>
                    <TabsTrigger value="insights">AI Insights</TabsTrigger>
                  </TabsList>

                  <TabsContent value="preferences" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="font-medium mb-3">Communication & Style</h5>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span>Communication Style</span>
                            <Badge>{selectedClient.preferences.communication}</Badge>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span>Wedding Style</span>
                            <Badge>{selectedClient.preferences.style}</Badge>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span>Budget Category</span>
                            <Badge>{selectedClient.preferences.budget}</Badge>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                            <span>Timeline Flexibility</span>
                            <Badge>{selectedClient.preferences.timeline}</Badge>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h5 className="font-medium mb-3">Priorities & Concerns</h5>
                        <div className="space-y-3">
                          <div>
                            <span className="text-sm font-medium text-gray-600">Top Priorities</span>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {selectedClient.preferences.priorities.map((priority, index) => (
                                <Badge key={index} className="bg-green-100 text-green-800">
                                  {priority}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-gray-600">Key Concerns</span>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {selectedClient.preferences.concerns.map((concern, index) => (
                                <Badge key={index} className="bg-orange-100 text-orange-800">
                                  {concern}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="interactions" className="space-y-4">
                    {selectedClient.interactions.map((interaction) => (
                      <div key={interaction.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{interaction.type}</Badge>
                            <Badge className={getSentimentColor(interaction.sentiment)}>
                              {interaction.sentiment}
                            </Badge>
                            <span className="text-sm text-gray-600">
                              {new Date(interaction.date).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-gray-700 mb-3">{interaction.summary}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h6 className="text-sm font-medium mb-2">Key Points</h6>
                            <ul className="text-sm space-y-1">
                              {interaction.keyPoints.map((point, index) => (
                                <li key={index} className="flex items-start gap-2">
                                  <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                                  {point}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h6 className="text-sm font-medium mb-2">Next Actions</h6>
                            <ul className="text-sm space-y-1">
                              {interaction.nextActions.map((action, index) => (
                                <li key={index} className="flex items-start gap-2">
                                  <Target className="w-3 h-3 text-blue-600 mt-0.5 flex-shrink-0" />
                                  {action}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="insights" className="space-y-4">
                    {selectedClient.aiInsights.map((insight) => (
                      <div key={insight.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <Badge className={getCategoryColor(insight.category)}>
                              {insight.category}
                            </Badge>
                            <span className="text-sm text-gray-600">
                              {insight.confidence}% confidence
                            </span>
                            {insight.actionable && (
                              <Badge className="bg-purple-100 text-purple-800">
                                Actionable
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(insight.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">{insight.insight}</p>
                        <div className="text-xs text-gray-500">
                          Source: {insight.source}
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Lightbulb className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                <div className="text-2xl font-bold">47</div>
                <div className="text-sm text-gray-600">Total Insights Generated</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">32</div>
                <div className="text-sm text-gray-600">Actionable Insights</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">89%</div>
                <div className="text-sm text-gray-600">Avg Confidence Score</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="personalization" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {personalizations.map((personalization) => (
              <Card key={personalization.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{personalization.name}</CardTitle>
                    <Badge variant={personalization.active ? "default" : "secondary"}>
                      {personalization.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <CardDescription>{personalization.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="text-center p-2 bg-blue-50 rounded">
                      <div className="font-medium">{personalization.performance.triggeredCount}</div>
                      <div className="text-gray-600">Triggered</div>
                    </div>
                    <div className="text-center p-2 bg-green-50 rounded">
                      <div className="font-medium">{personalization.performance.successRate}%</div>
                      <div className="text-gray-600">Success Rate</div>
                    </div>
                    <div className="text-center p-2 bg-purple-50 rounded">
                      <div className="font-medium">{personalization.performance.clientSatisfaction}%</div>
                      <div className="text-gray-600">Satisfaction</div>
                    </div>
                  </div>

                  {/* Rules Preview */}
                  <div>
                    <h5 className="text-sm font-medium mb-2">Personalization Rules ({personalization.rules.length})</h5>
                    <div className="space-y-2">
                      {personalization.rules.slice(0, 2).map((rule) => (
                        <div key={rule.id} className="p-2 bg-gray-50 rounded text-sm">
                          <div className="font-medium">{rule.trigger.replace('_', ' ')}</div>
                          <div className="text-gray-600">→ {rule.action.replace('_', ' ')}</div>
                        </div>
                      ))}
                      {personalization.rules.length > 2 && (
                        <div className="text-xs text-gray-500">
                          +{personalization.rules.length - 2} more rules
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      Configure Rules
                    </Button>
                    <Button size="sm" variant="outline">
                      View Performance
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Database className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">{clientMemories.length}</div>
                <div className="text-sm text-gray-600">Client Memories</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Brain className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">
                  {Math.round(clientMemories.reduce((acc, mem) => acc + mem.memoryScore, 0) / clientMemories.length)}%
                </div>
                <div className="text-sm text-gray-600">Avg Memory Score</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                <div className="text-2xl font-bold">91%</div>
                <div className="text-sm text-gray-600">AI Accuracy</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">67%</div>
                <div className="text-sm text-gray-600">Response Improvement</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}