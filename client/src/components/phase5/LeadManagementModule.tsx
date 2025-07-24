import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddButton } from '@/components/shared/AddButton';
import { AISuggestionEngine } from '@/components/ai/AISuggestionEngine';
import { 
  Users, 
  MessageSquare, 
  Phone, 
  Mail, 
  Calendar, 
  Target, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  Plus,
  Filter,
  Search,
  Bot
} from 'lucide-react';

interface LeadTemplate {
  id: string;
  name: string;
  category: 'Initial Contact' | 'Follow-Up' | 'Proposal' | 'Negotiation' | 'Closing';
  content: string;
  tags: string[];
  autoTrigger?: {
    condition: string;
    delay: number; // hours
  };
}

interface AutoTrackingRule {
  id: string;
  name: string;
  trigger: 'email_opened' | 'proposal_viewed' | 'no_response' | 'meeting_scheduled';
  action: 'send_followup' | 'create_task' | 'notify_planner' | 'update_stage';
  delay: number; // hours
  active: boolean;
}

export function LeadManagementModule() {
  const [activeTab, setActiveTab] = useState('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<LeadTemplate | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    category: 'Initial Contact' as const,
    content: '',
    tags: [] as string[]
  });

  const [templates] = useState<LeadTemplate[]>([
    {
      id: '1',
      name: 'Wedding Inquiry Response',
      category: 'Initial Contact',
      content: `Dear [Client Name],

Thank you for your interest in PSPL Weddings! We're thrilled that you're considering us for your special day.

I'd love to learn more about your dream wedding vision. Could we schedule a 15-minute call this week to discuss:
- Your wedding date and venue preferences
- Guest count and celebration style
- Budget range for your luxury destination wedding

Our team specializes in creating unforgettable Indian destination weddings with perfect blend of tradition and luxury.

When would be convenient for a quick chat?

Warm regards,
PSPL Weddings Team`,
      tags: ['initial', 'inquiry', 'wedding'],
      autoTrigger: {
        condition: 'new_lead_created',
        delay: 2
      }
    },
    {
      id: '2',
      name: 'Proposal Follow-Up',
      category: 'Follow-Up',
      content: `Hi [Client Name],

Hope you're doing well! I wanted to follow up on the proposal we sent for your [Event Type] on [Event Date].

I noticed you viewed it [Days] days ago. Do you have any questions about:
- Venue options and pricing
- Our comprehensive planning services
- Payment timeline and packages

I'm here to help customize everything to make your dream wedding perfect. Would you like to hop on a quick call to discuss any aspects?

Looking forward to hearing from you!

Best,
[Planner Name]`,
      tags: ['followup', 'proposal', 'engagement'],
      autoTrigger: {
        condition: 'proposal_not_responded_72h',
        delay: 72
      }
    },
    {
      id: '3',
      name: 'Budget Negotiation',
      category: 'Negotiation',
      content: `Dear [Client Name],

I understand budget is an important consideration for your wedding planning. Let me present some flexible options:

**Option 1: Phased Approach**
- Phase 1: Mehendi + Sangeet (60% of full package)
- Phase 2: Wedding + Reception (remaining 40%)

**Option 2: Seasonal Discount**
- 15% off for off-peak dates (July-September)
- 10% off for advance booking (6+ months)

**Option 3: Customized Package**
- Core ceremonies: ₹[Amount]
- Optional add-ons as budget allows

Would you like to discuss these options over a call? I'm confident we can create something beautiful within your budget.

Best regards,
PSPL Team`,
      tags: ['negotiation', 'budget', 'flexible'],
      autoTrigger: {
        condition: 'budget_objection_detected',
        delay: 24
      }
    }
  ]);

  const [autoRules] = useState<AutoTrackingRule[]>([
    {
      id: '1',
      name: 'Proposal Viewed But No Response',
      trigger: 'proposal_viewed',
      action: 'send_followup',
      delay: 48,
      active: true
    },
    {
      id: '2',
      name: 'Email Opened Multiple Times',
      trigger: 'email_opened',
      action: 'notify_planner',
      delay: 1,
      active: true
    },
    {
      id: '3',
      name: 'No Response for 7 Days',
      trigger: 'no_response',
      action: 'create_task',
      delay: 168,
      active: true
    }
  ]);

  const handleCreateTemplate = () => {
    if (newTemplate.name && newTemplate.content) {
      console.log('Creating template:', newTemplate);
      // Reset form
      setNewTemplate({
        name: '',
        category: 'Initial Contact',
        content: '',
        tags: []
      });
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Initial Contact': return 'bg-blue-100 text-blue-800';
      case 'Follow-Up': return 'bg-yellow-100 text-yellow-800';
      case 'Proposal': return 'bg-purple-100 text-purple-800';
      case 'Negotiation': return 'bg-orange-100 text-orange-800';
      case 'Closing': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Lead Management System</h2>
          <p className="text-gray-600">Automated message templates and tracking for lead conversion</p>
        </div>
        <AddButton
          label="Create Template"
          onClick={() => setActiveTab('create')}
          className="bg-blue-600 text-white"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="templates">Message Templates</TabsTrigger>
          <TabsTrigger value="auto-tracking">Auto Tracking</TabsTrigger>
          <TabsTrigger value="create">Create Template</TabsTrigger>
          <TabsTrigger value="analytics">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {templates.map((template) => (
              <Card key={template.id} className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setSelectedTemplate(template)}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <Badge className={getCategoryColor(template.category)}>
                      {template.category}
                    </Badge>
                  </div>
                  <CardDescription>
                    {template.autoTrigger && (
                      <div className="flex items-center gap-2 mt-2">
                        <Bot className="w-4 h-4" />
                        <span className="text-sm">Auto-trigger: {template.autoTrigger.delay}h delay</span>
                      </div>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-sm text-gray-600 line-clamp-3">
                      {template.content.substring(0, 150)}...
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {template.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <MessageSquare className="w-3 h-3 mr-1" />
                        Use Template
                      </Button>
                      <Button size="sm" variant="outline">
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedTemplate && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Template Preview: {selectedTemplate.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gray-50 p-4 rounded border">
                  <pre className="whitespace-pre-wrap text-sm font-sans">
                    {selectedTemplate.content}
                  </pre>
                </div>
                
                <AISuggestionEngine
                  inputText={selectedTemplate.content}
                  onSuggestionApply={(suggestion) => console.log('Applied:', suggestion)}
                  context="email"
                />
                
                <div className="flex gap-2">
                  <Button className="bg-green-600 text-white">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Send WhatsApp
                  </Button>
                  <Button variant="outline">
                    <Mail className="w-4 h-4 mr-2" />
                    Send Email
                  </Button>
                  <Button variant="outline">
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="auto-tracking" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automated Tracking Rules</CardTitle>
              <CardDescription>
                Set up automatic actions based on lead behavior and responses
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {autoRules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{rule.name}</h4>
                    <p className="text-sm text-gray-600">
                      When {rule.trigger.replace('_', ' ')} → {rule.action.replace('_', ' ')} 
                      (after {rule.delay}h)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={rule.active ? "default" : "secondary"}>
                      {rule.active ? "Active" : "Inactive"}
                    </Badge>
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
              
              <AddButton
                label="Add Auto Rule"
                onClick={() => console.log('Add auto rule')}
                variant="outline"
                className="w-full"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="create" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Template</CardTitle>
              <CardDescription>Design personalized message templates for different lead stages</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Template Name</label>
                  <Input
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                    placeholder="e.g., Budget Discussion Follow-up"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <Select 
                    value={newTemplate.category}
                    onValueChange={(value) => setNewTemplate({...newTemplate, category: value as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Initial Contact">Initial Contact</SelectItem>
                      <SelectItem value="Follow-Up">Follow-Up</SelectItem>
                      <SelectItem value="Proposal">Proposal</SelectItem>
                      <SelectItem value="Negotiation">Negotiation</SelectItem>
                      <SelectItem value="Closing">Closing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Message Content</label>
                <Textarea
                  value={newTemplate.content}
                  onChange={(e) => setNewTemplate({...newTemplate, content: e.target.value})}
                  placeholder="Write your template message here..."
                  className="min-h-[200px]"
                />
              </div>

              <AISuggestionEngine
                inputText={newTemplate.content}
                onSuggestionApply={(suggestion) => setNewTemplate({...newTemplate, content: suggestion})}
                context="email"
              />

              <div className="flex gap-2">
                <Button onClick={handleCreateTemplate} className="bg-blue-600 text-white">
                  Create Template
                </Button>
                <Button variant="outline" onClick={() => setActiveTab('templates')}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">89%</div>
                <div className="text-sm text-gray-600">Response Rate</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                <div className="text-2xl font-bold">2.3h</div>
                <div className="text-sm text-gray-600">Avg Response Time</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">34%</div>
                <div className="text-sm text-gray-600">Conversion Rate</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}