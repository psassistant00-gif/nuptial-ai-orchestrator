import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { AddButton } from '@/components/shared/AddButton';
import { 
  Calendar, 
  Clock, 
  Users, 
  Target, 
  CheckCircle, 
  AlertTriangle,
  Play,
  Pause,
  Settings,
  MessageSquare,
  TrendingUp,
  Zap
} from 'lucide-react';

interface FollowupSprint {
  id: string;
  name: string;
  clientType: 'Royal' | 'Traditional' | 'Modern' | 'Destination' | 'Intimate';
  phase: 'Initial Contact' | 'Consultation' | 'Planning' | 'Execution' | 'Post-Event';
  triggerType: 'Time-based' | 'Event-based' | 'Behavior-based' | 'PR Cycle';
  schedule: {
    frequency: 'Daily' | 'Weekly' | 'Bi-weekly' | 'Monthly' | 'Custom';
    interval: number;
    maxTouches: number;
  };
  templates: FollowupTemplate[];
  isActive: boolean;
  stats: {
    sent: number;
    opened: number;
    responded: number;
    converted: number;
  };
}

interface FollowupTemplate {
  id: string;
  sequence: number;
  type: 'Email' | 'WhatsApp' | 'SMS' | 'Call Reminder';
  subject: string;
  content: string;
  delayHours: number;
  conditions?: string[];
}

interface PRCycle {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  phase: 'Pre-Launch' | 'Launch' | 'Peak' | 'Sustain' | 'Cool-Down';
  followupIntensity: 'High' | 'Medium' | 'Low';
  targetSegments: string[];
  isActive: boolean;
}

export function CalendarAutoFollowups() {
  const [activeTab, setActiveTab] = useState('sprints');
  const [selectedSprint, setSelectedSprint] = useState<FollowupSprint | null>(null);

  const [followupSprints] = useState<FollowupSprint[]>([
    {
      id: '1',
      name: 'Royal Wedding Lead Nurture',
      clientType: 'Royal',
      phase: 'Initial Contact',
      triggerType: 'Time-based',
      schedule: {
        frequency: 'Weekly',
        interval: 7,
        maxTouches: 8
      },
      templates: [
        {
          id: '1',
          sequence: 1,
          type: 'Email',
          subject: 'Welcome to PSPL Royal Experience',
          content: 'Thank you for considering PSPL for your royal celebration...',
          delayHours: 2
        },
        {
          id: '2',
          sequence: 2,
          type: 'WhatsApp',
          subject: 'Palace Venue Options',
          content: 'Hi [Name], I wanted to share some exclusive palace venues...',
          delayHours: 72,
          conditions: ['no_email_response']
        }
      ],
      isActive: true,
      stats: {
        sent: 45,
        opened: 38,
        responded: 12,
        converted: 3
      }
    },
    {
      id: '2',
      name: 'Destination Wedding Pipeline',
      clientType: 'Destination',
      phase: 'Consultation',
      triggerType: 'Event-based',
      schedule: {
        frequency: 'Custom',
        interval: 5,
        maxTouches: 12
      },
      templates: [
        {
          id: '3',
          sequence: 1,
          type: 'Email',
          subject: 'Your Dream Destination Awaits',
          content: 'Following our consultation, here are the perfect destinations...',
          delayHours: 24
        }
      ],
      isActive: true,
      stats: {
        sent: 28,
        opened: 24,
        responded: 8,
        converted: 2
      }
    }
  ]);

  const [prCycles] = useState<PRCycle[]>([
    {
      id: '1',
      name: 'Wedding Season 2025 Launch',
      startDate: '2025-09-01',
      endDate: '2025-12-31',
      phase: 'Launch',
      followupIntensity: 'High',
      targetSegments: ['Royal', 'Traditional', 'Destination'],
      isActive: true
    },
    {
      id: '2',
      name: 'Summer Destination Promo',
      startDate: '2025-03-01',
      endDate: '2025-06-30',
      phase: 'Pre-Launch',
      followupIntensity: 'Medium',
      targetSegments: ['Destination', 'Modern'],
      isActive: false
    }
  ]);

  const getClientTypeColor = (type: string) => {
    switch (type) {
      case 'Royal': return 'bg-purple-100 text-purple-800';
      case 'Traditional': return 'bg-amber-100 text-amber-800';
      case 'Modern': return 'bg-blue-100 text-blue-800';
      case 'Destination': return 'bg-green-100 text-green-800';
      case 'Intimate': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'Initial Contact': return 'bg-blue-100 text-blue-800';
      case 'Consultation': return 'bg-yellow-100 text-yellow-800';
      case 'Planning': return 'bg-orange-100 text-orange-800';
      case 'Execution': return 'bg-green-100 text-green-800';
      case 'Post-Event': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateConversionRate = (stats: any) => {
    return stats.sent > 0 ? ((stats.converted / stats.sent) * 100).toFixed(1) : '0.0';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Calendar & Auto Follow-ups</h2>
          <p className="text-gray-600">Sprint logic for automated follow-ups based on client type, phase, and PR cycles</p>
        </div>
        <div className="flex gap-2">
          <AddButton
            label="Create Sprint"
            onClick={() => console.log('Create sprint')}
            className="bg-blue-600 text-white"
            icon={<Zap className="w-4 h-4" />}
          />
          <AddButton
            label="Schedule Campaign"
            onClick={() => console.log('Schedule campaign')}
            variant="outline"
            icon={<Calendar className="w-4 h-4" />}
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="sprints">Follow-up Sprints</TabsTrigger>
          <TabsTrigger value="pr-cycles">PR Cycles</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="analytics">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="sprints" className="space-y-6">
          {/* Sprint Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {followupSprints.map((sprint) => (
              <Card 
                key={sprint.id} 
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedSprint?.id === sprint.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedSprint(sprint)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{sprint.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      {sprint.isActive ? (
                        <Play className="w-4 h-4 text-green-600" />
                      ) : (
                        <Pause className="w-4 h-4 text-gray-400" />
                      )}
                      <Badge variant={sprint.isActive ? "default" : "secondary"}>
                        {sprint.isActive ? "Active" : "Paused"}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>
                    <div className="flex items-center gap-4 mt-2">
                      <Badge className={getClientTypeColor(sprint.clientType)}>
                        {sprint.clientType}
                      </Badge>
                      <Badge className={getPhaseColor(sprint.phase)}>
                        {sprint.phase}
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {sprint.schedule.frequency} • {sprint.templates.length} templates
                      </span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Sprint Stats */}
                  <div className="grid grid-cols-4 gap-3 text-sm">
                    <div className="text-center p-2 bg-blue-50 rounded">
                      <div className="font-medium">{sprint.stats.sent}</div>
                      <div className="text-gray-600">Sent</div>
                    </div>
                    <div className="text-center p-2 bg-green-50 rounded">
                      <div className="font-medium">{sprint.stats.opened}</div>
                      <div className="text-gray-600">Opened</div>
                    </div>
                    <div className="text-center p-2 bg-yellow-50 rounded">
                      <div className="font-medium">{sprint.stats.responded}</div>
                      <div className="text-gray-600">Replied</div>
                    </div>
                    <div className="text-center p-2 bg-purple-50 rounded">
                      <div className="font-medium">{sprint.stats.converted}</div>
                      <div className="text-gray-600">Converted</div>
                    </div>
                  </div>

                  {/* Conversion Rate */}
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <span className="text-sm font-medium">Conversion Rate</span>
                    <Badge className="bg-green-100 text-green-800">
                      {calculateConversionRate(sprint.stats)}%
                    </Badge>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <Settings className="w-3 h-3 mr-1" />
                      Configure
                    </Button>
                    <Button 
                      size="sm" 
                      variant={sprint.isActive ? "destructive" : "default"}
                      onClick={(e) => {
                        e.stopPropagation();
                        sprint.isActive = !sprint.isActive;
                      }}
                    >
                      {sprint.isActive ? (
                        <>
                          <Pause className="w-3 h-3 mr-1" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 mr-1" />
                          Activate
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selected Sprint Details */}
          {selectedSprint && (
            <Card>
              <CardHeader>
                <CardTitle>Sprint Configuration: {selectedSprint.name}</CardTitle>
                <CardDescription>
                  Manage follow-up sequences and automation rules
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Sprint Settings */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium">Frequency</label>
                    <Select value={selectedSprint.schedule.frequency}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Daily">Daily</SelectItem>
                        <SelectItem value="Weekly">Weekly</SelectItem>
                        <SelectItem value="Bi-weekly">Bi-weekly</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Interval (days)</label>
                    <Input 
                      type="number" 
                      value={selectedSprint.schedule.interval}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Max Touches</label>
                    <Input 
                      type="number" 
                      value={selectedSprint.schedule.maxTouches}
                      className="mt-1"
                    />
                  </div>
                </div>

                {/* Follow-up Templates */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium">Follow-up Sequence</h4>
                    <AddButton
                      label="Add Template"
                      onClick={() => console.log('Add template')}
                      variant="outline"
                      size="sm"
                    />
                  </div>
                  <div className="space-y-3">
                    {selectedSprint.templates.map((template) => (
                      <div key={template.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium">
                              {template.sequence}
                            </div>
                            <Badge variant="outline">{template.type}</Badge>
                            <span className="text-sm text-gray-600">
                              After {template.delayHours}h
                            </span>
                          </div>
                          <h5 className="font-medium">{template.subject}</h5>
                          <p className="text-sm text-gray-600 mt-1">
                            {template.content.substring(0, 80)}...
                          </p>
                          {template.conditions && (
                            <div className="flex gap-1 mt-2">
                              {template.conditions.map((condition, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {condition.replace('_', ' ')}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button size="sm" variant="outline">
                            Test
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pr-cycles" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {prCycles.map((cycle) => (
              <Card key={cycle.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{cycle.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Switch checked={cycle.isActive} />
                      <Badge variant={cycle.isActive ? "default" : "secondary"}>
                        {cycle.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(cycle.startDate).toLocaleDateString()} - {new Date(cycle.endDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        <span>Phase: {cycle.phase}</span>
                      </div>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <span className="text-sm font-medium">Follow-up Intensity</span>
                    <Badge 
                      className={
                        cycle.followupIntensity === 'High' ? 'bg-red-100 text-red-800' :
                        cycle.followupIntensity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }
                    >
                      {cycle.followupIntensity}
                    </Badge>
                  </div>

                  <div>
                    <h5 className="text-sm font-medium mb-2">Target Segments</h5>
                    <div className="flex flex-wrap gap-2">
                      {cycle.targetSegments.map((segment, index) => (
                        <Badge key={index} className={getClientTypeColor(segment)}>
                          {segment}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      Configure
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

        <TabsContent value="calendar" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Follow-up Calendar View
              </CardTitle>
              <CardDescription>
                Visual timeline of all scheduled follow-ups and PR campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-8 text-center bg-gray-50 rounded-lg">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Calendar Integration</h3>
                <p className="text-gray-500 mb-4">Advanced calendar view with sprint timelines and follow-up schedules</p>
                <Button className="bg-blue-600 text-white">
                  <Calendar className="w-4 h-4 mr-2" />
                  Open Calendar View
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">73</div>
                <div className="text-sm text-gray-600">Total Sprints Sent</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">84.3%</div>
                <div className="text-sm text-gray-600">Avg Open Rate</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">23.1%</div>
                <div className="text-sm text-gray-600">Response Rate</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                <div className="text-2xl font-bold">11.2%</div>
                <div className="text-sm text-gray-600">Conversion Rate</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}