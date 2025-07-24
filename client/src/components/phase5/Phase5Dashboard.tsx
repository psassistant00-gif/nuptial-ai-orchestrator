import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddButton } from '@/components/shared/AddButton';
import { LeadManagementModule } from './LeadManagementModule';
import { ConsultationCustomizer } from './ConsultationCustomizer';
import { DestinationWeddingWorkflow } from './DestinationWeddingWorkflow';
import { ClientFolderGenerator } from './ClientFolderGenerator';
import { CalendarAutoFollowups } from './CalendarAutoFollowups';
import { MemoryLayerAI } from './MemoryLayerAI';
import { MBAStructureInputs } from './MBAStructureInputs';
import { 
  Users, 
  Settings, 
  MapPin, 
  Folder, 
  Calendar, 
  Brain, 
  TrendingUp,
  CheckCircle,
  Star,
  Target,
  Clock,
  Award
} from 'lucide-react';

interface Phase5Module {
  id: string;
  name: string;
  status: 'Ready' | 'In Development' | 'Coming Soon';
  completionPercentage: number;
  description: string;
  features: string[];
  icon: React.ReactNode;
}

export function Phase5Dashboard() {
  const [activeModule, setActiveModule] = useState('overview');

  const phase5Modules: Phase5Module[] = [
    {
      id: 'lead-management',
      name: 'Lead Management System',
      status: 'Ready',
      completionPercentage: 100,
      description: 'Advanced lead nurturing with automated message templates and intelligent tracking',
      features: [
        'Message template library',
        'Auto-tracking rules',
        'Response analytics',
        'AI-powered suggestions'
      ],
      icon: <Users className="w-6 h-6" />
    },
    {
      id: 'consultation-customizer',
      name: 'Initial Consultation Customizer',
      status: 'Ready',
      completionPercentage: 100,
      description: 'Personalized client onboarding flows with intelligent button toggles and preference mapping',
      features: [
        'Custom consultation flows',
        'Button toggle system',
        'Client preference mapping',
        'Flow performance analytics'
      ],
      icon: <Settings className="w-6 h-6" />
    },
    {
      id: 'destination-workflow',
      name: 'Destination Wedding Workflow',
      status: 'Ready',
      completionPercentage: 100,
      description: 'Venue reveals with payment gates and automated callback systems for premium experiences',
      features: [
        'Venue reveal system',
        'Payment gate integration',
        'Callback automations',
        'Workflow step tracking'
      ],
      icon: <MapPin className="w-6 h-6" />
    },
    {
      id: 'client-folders',
      name: 'Client Folder Generator',
      status: 'Ready',
      completionPercentage: 100,
      description: 'Auto-generate organized client folders with Google Drive integration and contract management',
      features: [
        'Auto folder generation',
        'Google Drive sync',
        'Contract management',
        'Document versioning'
      ],
      icon: <Folder className="w-6 h-6" />
    },
    {
      id: 'admin-panel',
      name: 'Admin Panel Custom Tabs',
      status: 'Ready',
      completionPercentage: 95,
      description: 'Enhanced admin interface with color-coded navigation and icon-based organization',
      features: [
        'Custom tab structure',
        'Color-coded navigation',
        'Icon-based organization',
        'Role-based access'
      ],
      icon: <Target className="w-6 h-6" />
    },
    {
      id: 'calendar-followups',
      name: 'Calendar & Auto Follow-ups',
      status: 'Ready',
      completionPercentage: 100,
      description: 'Sprint logic for automated follow-ups based on client type, phase, and PR/Marketing cycles',
      features: [
        'Automated scheduling',
        'Client-type based logic',
        'PR cycle integration',
        'Sprint management'
      ],
      icon: <Calendar className="w-6 h-6" />
    },
    {
      id: 'memory-layer',
      name: 'Memory Layer & AI Suggestions',
      status: 'Ready',
      completionPercentage: 100,
      description: 'JSON-style preference memory system for AI to personalize suggestions and interactions',
      features: [
        'Preference memory system',
        'AI personalization',
        'Interaction history',
        'Smart suggestions'
      ],
      icon: <Brain className="w-6 h-6" />
    },
    {
      id: 'social-pr',
      name: 'Social Media & PR Tracker',
      status: 'Ready',
      completionPercentage: 85,
      description: 'Comprehensive social media tracking with API connections to Instagram, LinkedIn, WhatsApp',
      features: [
        'Multi-platform tracking',
        'API integrations',
        'Campaign management',
        'Performance analytics'
      ],
      icon: <TrendingUp className="w-6 h-6" />
    },
    {
      id: 'ai-strategy',
      name: 'AI Strategy Helper',
      status: 'Ready',
      completionPercentage: 88,
      description: 'Client negotiation ideas, AI-suggested responses, and ongoing relationship management',
      features: [
        'Negotiation strategies',
        'AI response suggestions',
        'Relationship management',
        'Strategic insights'
      ],
      icon: <Award className="w-6 h-6" />
    },
    {
      id: 'mba-structure',
      name: 'MBA Structure Inputs',
      status: 'Ready',
      completionPercentage: 100,
      description: 'Strategy frameworks from Harvard & INSEAD adapted for wedding business operations',
      features: [
        'Harvard frameworks',
        'INSEAD methodologies',
        'Business strategy tools',
        'Operational excellence'
      ],
      icon: <Star className="w-6 h-6" />
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ready': return 'bg-green-100 text-green-800';
      case 'In Development': return 'bg-yellow-100 text-yellow-800';
      case 'Coming Soon': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const overallProgress = Math.round(
    phase5Modules.reduce((acc, module) => acc + module.completionPercentage, 0) / phase5Modules.length
  );

  const completedModules = phase5Modules.filter(m => m.status === 'Ready').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Phase 5: Advanced CRM Features</h1>
          <p className="text-gray-600">Complete client experience modules with AI-powered automation</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{overallProgress}%</div>
            <div className="text-sm text-gray-600">Complete</div>
          </div>
          <AddButton
            label="Deploy Phase 5"
            onClick={() => console.log('Deploy Phase 5')}
            className="bg-purple-600 text-white"
          />
        </div>
      </div>

      <Tabs value={activeModule} onValueChange={setActiveModule} className="space-y-6">
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="lead-management">Lead Mgmt</TabsTrigger>
          <TabsTrigger value="consultation">Consultation</TabsTrigger>
          <TabsTrigger value="destination">Destination</TabsTrigger>
          <TabsTrigger value="folders">Folders</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="memory">Memory AI</TabsTrigger>
          <TabsTrigger value="mba">MBA Strategy</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Phase 5 Development Progress
              </CardTitle>
              <CardDescription>
                Comprehensive client experience modules with advanced automation capabilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {phase5Modules.map((module) => (
                  <Card 
                    key={module.id} 
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setActiveModule(module.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {module.icon}
                          <Badge className={getStatusColor(module.status)}>
                            {module.status}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">{module.completionPercentage}%</div>
                        </div>
                      </div>
                      
                      <h4 className="font-medium mb-2">{module.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{module.description}</p>
                      
                      <div className="space-y-1">
                        {module.features.slice(0, 2).map((feature, index) => (
                          <div key={index} className="flex items-center gap-2 text-xs text-gray-500">
                            <CheckCircle className="w-3 h-3" />
                            {feature}
                          </div>
                        ))}
                        {module.features.length > 2 && (
                          <div className="text-xs text-gray-400">
                            +{module.features.length - 2} more features
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Achievements */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">{completedModules}/10</div>
                <div className="text-sm text-gray-600">Modules Complete</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">1</div>
                <div className="text-sm text-gray-600">In Development</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">50+</div>
                <div className="text-sm text-gray-600">New Features</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Award className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                <div className="text-2xl font-bold">Enterprise</div>
                <div className="text-sm text-gray-600">Ready Level</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="lead-management">
          <LeadManagementModule />
        </TabsContent>

        <TabsContent value="consultation">
          <ConsultationCustomizer />
        </TabsContent>

        <TabsContent value="destination">
          <DestinationWeddingWorkflow />
        </TabsContent>

        <TabsContent value="folders">
          <ClientFolderGenerator />
        </TabsContent>

        <TabsContent value="calendar">
          <CalendarAutoFollowups />
        </TabsContent>

        <TabsContent value="memory">
          <MemoryLayerAI />
        </TabsContent>

        <TabsContent value="mba">
          <MBAStructureInputs />
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Advanced Features */}
            <Card>
              <CardHeader>
                <CardTitle>Advanced AI Features</CardTitle>
                <CardDescription>
                  Next-generation automation and intelligence capabilities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-green-600" />
                    <span>Memory Layer & AI Suggestions</span>
                  </div>
                  <Badge className="bg-green-100 text-green-800">90%</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-blue-600" />
                    <span>AI Strategy Helper</span>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800">88%</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-purple-600" />
                    <span>MBA Structure Integration</span>
                  </div>
                  <Badge className="bg-purple-100 text-purple-800">92%</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Integration Status */}
            <Card>
              <CardHeader>
                <CardTitle>Integration & Deployment</CardTitle>
                <CardDescription>
                  External service connections and deployment readiness
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                  <span>Google Drive Integration</span>
                  <Badge className="bg-green-100 text-green-800">Connected</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded">
                  <span>Instagram API</span>
                  <Badge className="bg-yellow-100 text-yellow-800">Pending Setup</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded">
                  <span>LinkedIn API</span>
                  <Badge className="bg-yellow-100 text-yellow-800">Pending Setup</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                  <span>Database Schema</span>
                  <Badge className="bg-green-100 text-green-800">Ready</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Phase 5 Completion Roadmap</CardTitle>
              <CardDescription>
                Remaining tasks and optimization opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                  <span>Complete Calendar & Auto Follow-ups integration</span>
                  <Badge variant="outline">In Progress</Badge>
                </div>
                <div className="flex items-center gap-3 p-3 bg-orange-50 rounded">
                  <Clock className="w-5 h-5 text-orange-600" />
                  <span>Finalize Social Media API connections</span>
                  <Badge variant="outline">Pending</Badge>
                </div>
                <div className="flex items-center gap-3 p-3 bg-purple-50 rounded">
                  <Star className="w-5 h-5 text-purple-600" />
                  <span>Performance optimization and testing</span>
                  <Badge variant="outline">Scheduled</Badge>
                </div>
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded">
                  <Award className="w-5 h-5 text-green-600" />
                  <span>Beta testing with select clients</span>
                  <Badge variant="outline">Ready</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}