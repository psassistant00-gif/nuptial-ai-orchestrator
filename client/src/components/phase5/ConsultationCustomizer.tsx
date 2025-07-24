import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddButton } from '@/components/shared/AddButton';
import { 
  Settings, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  User, 
  Heart, 
  MapPin,
  Camera,
  Music,
  Utensils,
  Users,
  Palette,
  FileText,
  Flag
} from 'lucide-react';

interface ConsultationFlow {
  id: string;
  name: string;
  steps: ConsultationStep[];
  clientType: 'Traditional' | 'Modern' | 'Fusion' | 'Minimalist' | 'Royal';
  estimatedDuration: number; // minutes
  customizations: FlowCustomization[];
}

interface ConsultationStep {
  id: string;
  title: string;
  type: 'question' | 'presentation' | 'planning' | 'documentation';
  content: string;
  required: boolean;
  estimatedTime: number; // minutes
  flags?: string[];
  followUpActions?: string[];
}

interface FlowCustomization {
  id: string;
  name: string;
  type: 'toggle' | 'dropdown' | 'text' | 'number' | 'date';
  value: any;
  description: string;
}

interface ClientPreference {
  category: string;
  key: string;
  value: string;
  priority: 'High' | 'Medium' | 'Low';
  notes?: string;
}

export function ConsultationCustomizer() {
  const [activeFlow, setActiveFlow] = useState<ConsultationFlow | null>(null);
  const [customizing, setCustomizing] = useState(false);
  const [clientPrefs, setClientPrefs] = useState<ClientPreference[]>([]);

  const [consultationFlows] = useState<ConsultationFlow[]>([
    {
      id: '1',
      name: 'Royal Wedding Discovery',
      clientType: 'Royal',
      estimatedDuration: 90,
      steps: [
        {
          id: '1',
          title: 'Vision & Heritage Discussion',
          type: 'question',
          content: 'Understanding family traditions, cultural heritage, and grand vision for the celebration',
          required: true,
          estimatedTime: 20,
          flags: ['heritage', 'traditions', 'grand-scale'],
          followUpActions: ['Document family traditions', 'Research heritage venues']
        },
        {
          id: '2',
          title: 'Venue Portfolio Presentation',
          type: 'presentation',
          content: 'Showcase premium palace venues, heritage properties, and luxury destinations',
          required: true,
          estimatedTime: 25,
          flags: ['luxury', 'heritage', 'presentation']
        },
        {
          id: '3',
          title: 'Guest Scale & Logistics Planning',
          type: 'planning',
          content: 'Planning for 300+ guests, accommodation, transport, and multi-day celebrations',
          required: true,
          estimatedTime: 30,
          flags: ['large-scale', 'logistics', 'accommodation'],
          followUpActions: ['Create guest management plan', 'Hotel block bookings']
        },
        {
          id: '4',
          title: 'Investment & Timeline Documentation',
          type: 'documentation',
          content: 'Budget discussion, payment plans, and detailed timeline creation',
          required: true,
          estimatedTime: 15,
          flags: ['budget', 'timeline', 'investment']
        }
      ],
      customizations: [
        {
          id: '1',
          name: 'Include Heritage Research',
          type: 'toggle',
          value: true,
          description: 'Research family heritage and incorporate traditional elements'
        },
        {
          id: '2',
          name: 'Guest Count Focus',
          type: 'dropdown',
          value: '300+',
          description: 'Tailor presentation for guest scale'
        }
      ]
    },
    {
      id: '2',
      name: 'Modern Fusion Experience',
      clientType: 'Fusion',
      estimatedDuration: 60,
      steps: [
        {
          id: '1',
          title: 'Style Fusion Exploration',
          type: 'question',
          content: 'Blending traditional and contemporary elements for unique celebration',
          required: true,
          estimatedTime: 15,
          flags: ['fusion', 'contemporary', 'unique']
        },
        {
          id: '2',
          title: 'Creative Venue Options',
          type: 'presentation',
          content: 'Non-traditional venues: beaches, gardens, art galleries, boutique hotels',
          required: true,
          estimatedTime: 20,
          flags: ['creative', 'non-traditional', 'artistic']
        },
        {
          id: '3',
          title: 'Innovation Planning Session',
          type: 'planning',
          content: 'Technology integration, unique experiences, personalized touches',
          required: true,
          estimatedTime: 20,
          flags: ['innovation', 'technology', 'personalized'],
          followUpActions: ['Tech vendor research', 'Custom experience design']
        },
        {
          id: '4',
          title: 'Creative Budget & Timeline',
          type: 'documentation',
          content: 'Flexible budgeting for creative elements and innovative planning',
          required: true,
          estimatedTime: 5,
          flags: ['flexible', 'creative-budget']
        }
      ],
      customizations: [
        {
          id: '1',
          name: 'Tech Integration Level',
          type: 'dropdown',
          value: 'Moderate',
          description: 'Level of technology and innovation integration'
        },
        {
          id: '2',
          name: 'Include Sustainability Options',
          type: 'toggle',
          value: true,
          description: 'Present eco-friendly and sustainable wedding options'
        }
      ]
    }
  ]);

  const [buttonFlags] = useState([
    { id: 'heritage', label: 'Heritage Focus', color: 'bg-amber-100 text-amber-800' },
    { id: 'luxury', label: 'Luxury Experience', color: 'bg-purple-100 text-purple-800' },
    { id: 'intimate', label: 'Intimate Celebration', color: 'bg-pink-100 text-pink-800' },
    { id: 'destination', label: 'Destination Focus', color: 'bg-blue-100 text-blue-800' },
    { id: 'budget-conscious', label: 'Budget Conscious', color: 'bg-green-100 text-green-800' },
    { id: 'technology', label: 'Tech Integration', color: 'bg-cyan-100 text-cyan-800' },
    { id: 'sustainability', label: 'Eco-Friendly', color: 'bg-emerald-100 text-emerald-800' },
    { id: 'cultural-fusion', label: 'Cultural Fusion', color: 'bg-orange-100 text-orange-800' }
  ]);

  const toggleFlag = (stepId: string, flagId: string) => {
    if (activeFlow) {
      const updatedFlow = { ...activeFlow };
      const step = updatedFlow.steps.find(s => s.id === stepId);
      if (step) {
        if (!step.flags) step.flags = [];
        if (step.flags.includes(flagId)) {
          step.flags = step.flags.filter(f => f !== flagId);
        } else {
          step.flags.push(flagId);
        }
        setActiveFlow(updatedFlow);
      }
    }
  };

  const addClientPreference = () => {
    const newPref: ClientPreference = {
      category: 'General',
      key: '',
      value: '',
      priority: 'Medium'
    };
    setClientPrefs([...clientPrefs, newPref]);
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'question': return <User className="w-5 h-5" />;
      case 'presentation': return <FileText className="w-5 h-5" />;
      case 'planning': return <Calendar className="w-5 h-5" />;
      case 'documentation': return <CheckCircle className="w-5 h-5" />;
      default: return <Settings className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'question': return 'bg-blue-100 text-blue-800';
      case 'presentation': return 'bg-purple-100 text-purple-800';
      case 'planning': return 'bg-green-100 text-green-800';
      case 'documentation': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Consultation Customizer</h2>
          <p className="text-gray-600">Personalize client onboarding flows with intelligent button toggles and flags</p>
        </div>
        <div className="flex gap-2">
          <AddButton
            label="Create Flow"
            onClick={() => setCustomizing(true)}
            className="bg-purple-600 text-white"
          />
          <Button
            variant={customizing ? "default" : "outline"}
            onClick={() => setCustomizing(!customizing)}
            className={customizing ? "bg-orange-600 text-white" : ""}
          >
            <Settings className="w-4 h-4 mr-2" />
            {customizing ? "Exit Customization" : "Customize Mode"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="flows" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="flows">Consultation Flows</TabsTrigger>
          <TabsTrigger value="preferences">Client Preferences</TabsTrigger>
          <TabsTrigger value="analytics">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="flows" className="space-y-6">
          {/* Flow Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {consultationFlows.map((flow) => (
              <Card 
                key={flow.id} 
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  activeFlow?.id === flow.id ? 'ring-2 ring-purple-500' : ''
                }`}
                onClick={() => setActiveFlow(flow)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{flow.name}</CardTitle>
                    <Badge variant="outline">{flow.clientType}</Badge>
                  </div>
                  <CardDescription>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{flow.estimatedDuration} min</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        <span>{flow.steps.length} steps</span>
                      </div>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {flow.steps.slice(0, 2).map((step) => (
                      <div key={step.id} className="flex items-center gap-2 text-sm">
                        {getStepIcon(step.type)}
                        <span>{step.title}</span>
                      </div>
                    ))}
                    {flow.steps.length > 2 && (
                      <div className="text-sm text-gray-500">
                        +{flow.steps.length - 2} more steps
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Active Flow Details */}
          {activeFlow && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Customizing: {activeFlow.name}</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Preview Flow
                    </Button>
                    <Button size="sm" className="bg-purple-600 text-white">
                      Save Changes
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Steps Configuration */}
                <div className="space-y-4">
                  <h4 className="font-medium">Consultation Steps</h4>
                  {activeFlow.steps.map((step, index) => (
                    <div key={step.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </div>
                          <div>
                            <h5 className="font-medium">{step.title}</h5>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={getTypeColor(step.type)}>
                                {step.type}
                              </Badge>
                              <span className="text-sm text-gray-500">{step.estimatedTime} min</span>
                              {step.required && (
                                <Badge variant="outline" className="text-xs">Required</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        {customizing && (
                          <div className="flex items-center gap-2">
                            <Switch 
                              checked={step.required}
                              onCheckedChange={(checked) => {
                                step.required = checked;
                                setActiveFlow({...activeFlow});
                              }}
                            />
                            <span className="text-sm">Required</span>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">{step.content}</p>
                      
                      {/* Button Flags */}
                      {customizing && (
                        <div className="space-y-3">
                          <h6 className="text-sm font-medium">Button Toggles & Flags</h6>
                          <div className="flex flex-wrap gap-2">
                            {buttonFlags.map((flag) => (
                              <Button
                                key={flag.id}
                                variant="outline"
                                size="sm"
                                onClick={() => toggleFlag(step.id, flag.id)}
                                className={`${
                                  step.flags?.includes(flag.id) 
                                    ? flag.color
                                    : 'bg-gray-50 text-gray-600'
                                }`}
                              >
                                <Flag className="w-3 h-3 mr-1" />
                                {flag.label}
                              </Button>
                            ))}
                          </div>
                          
                          {step.flags && step.flags.length > 0 && (
                            <div className="text-xs text-gray-500">
                              Active flags: {step.flags.join(', ')}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {step.followUpActions && (
                        <div className="mt-3">
                          <h6 className="text-sm font-medium mb-2">Follow-up Actions</h6>
                          <div className="space-y-1">
                            {step.followUpActions.map((action, idx) => (
                              <div key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                                <CheckCircle className="w-3 h-3" />
                                {action}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Flow Customizations */}
                <div className="space-y-4">
                  <h4 className="font-medium">Flow-Level Customizations</h4>
                  {activeFlow.customizations.map((custom) => (
                    <div key={custom.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                      <div>
                        <h6 className="font-medium">{custom.name}</h6>
                        <p className="text-sm text-gray-600">{custom.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {custom.type === 'toggle' && (
                          <Switch 
                            checked={custom.value}
                            onCheckedChange={(checked) => {
                              custom.value = checked;
                              setActiveFlow({...activeFlow});
                            }}
                          />
                        )}
                        {custom.type === 'dropdown' && (
                          <Select 
                            value={custom.value}
                            onValueChange={(value) => {
                              custom.value = value;
                              setActiveFlow({...activeFlow});
                            }}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="50-100">50-100</SelectItem>
                              <SelectItem value="100-200">100-200</SelectItem>
                              <SelectItem value="200-300">200-300</SelectItem>
                              <SelectItem value="300+">300+</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Client Preference Mapping</CardTitle>
                <AddButton
                  label="Add Preference"
                  onClick={addClientPreference}
                  variant="outline"
                />
              </div>
              <CardDescription>
                Configure how client preferences are captured and stored during consultations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {clientPrefs.map((pref, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg">
                  <Input
                    placeholder="Category (e.g., Venue)"
                    value={pref.category}
                    onChange={(e) => {
                      const updated = [...clientPrefs];
                      updated[index].category = e.target.value;
                      setClientPrefs(updated);
                    }}
                  />
                  <Input
                    placeholder="Preference Key"
                    value={pref.key}
                    onChange={(e) => {
                      const updated = [...clientPrefs];
                      updated[index].key = e.target.value;
                      setClientPrefs(updated);
                    }}
                  />
                  <Input
                    placeholder="Value"
                    value={pref.value}
                    onChange={(e) => {
                      const updated = [...clientPrefs];
                      updated[index].value = e.target.value;
                      setClientPrefs(updated);
                    }}
                  />
                  <Select 
                    value={pref.priority}
                    onValueChange={(value) => {
                      const updated = [...clientPrefs];
                      updated[index].priority = value as 'High' | 'Medium' | 'Low';
                      setClientPrefs(updated);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High Priority</SelectItem>
                      <SelectItem value="Medium">Medium Priority</SelectItem>
                      <SelectItem value="Low">Low Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">47 min</div>
                <div className="text-sm text-gray-600">Avg Consultation Time</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">92%</div>
                <div className="text-sm text-gray-600">Conversion Rate</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Heart className="w-8 h-8 mx-auto mb-2 text-pink-600" />
                <div className="text-2xl font-bold">4.8/5</div>
                <div className="text-sm text-gray-600">Client Satisfaction</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}