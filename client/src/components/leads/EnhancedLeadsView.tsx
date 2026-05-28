// @ts-nocheck
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AddButton } from '@/components/shared/AddButton';
import { AISuggestionEngine } from '@/components/ai/AISuggestionEngine';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  Plus, 
  Brain, 
  MessageSquare, 
  Calendar, 
  Phone, 
  Mail,
  WhatsApp,
  Target,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface Lead {
  id: string;
  clientName: string;
  contactPhone?: string;
  contactEmail?: string;
  eventType: string;
  eventDate: string;
  budgetEstimate: string;
  currentStage: string;
  probability: string;
  status: string;
  source?: string;
  notes?: string;
  lastContactDate?: string;
  nextFollowUpDate?: string;
  assignedPlanner?: string;
}

interface EnhancedLeadsViewProps {
  leads: Lead[];
  onAddLead?: (lead: Partial<Lead>) => void;
  onUpdateLead?: (id: string, updates: Partial<Lead>) => void;
}

export function EnhancedLeadsView({ leads, onAddLead, onUpdateLead }: EnhancedLeadsViewProps) {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [followUpText, setFollowUpText] = useState('');
  const { toast } = useToast();

  const [newLead, setNewLead] = useState<Partial<Lead>>({
    clientName: '',
    contactPhone: '',
    contactEmail: '',
    eventType: '',
    eventDate: '',
    budgetEstimate: '',
    currentStage: 'New',
    source: 'Website'
  });

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'New': return 'bg-blue-100 text-blue-800';
      case 'Call Booked': return 'bg-yellow-100 text-yellow-800';
      case 'Proposal Sent': return 'bg-purple-100 text-purple-800';
      case 'Follow-Up': return 'bg-orange-100 text-orange-800';
      case 'Won': return 'bg-green-100 text-green-800';
      case 'Lost': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyLevel = (lead: Lead) => {
    const lastContact = lead.lastContactDate ? new Date(lead.lastContactDate) : new Date();
    const daysSinceContact = Math.floor((Date.now() - lastContact.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceContact > 7) return 'high';
    if (daysSinceContact > 3) return 'medium';
    return 'low';
  };

  const handleAddLead = () => {
    if (onAddLead) {
      onAddLead({
        ...newLead,
        id: 'lead_' + Date.now(),
        status: 'active',
        probability: '0.3'
      });
      setNewLead({
        clientName: '',
        contactPhone: '',
        contactEmail: '',
        eventType: '',
        eventDate: '',
        budgetEstimate: '',
        currentStage: 'New',
        source: 'Website'
      });
      setShowAddForm(false);
      toast({
        title: "Lead Added",
        description: "New lead has been added to your pipeline",
      });
    }
  };

  const handleUpdateNotes = (leadId: string, notes: string) => {
    if (onUpdateLead) {
      onUpdateLead(leadId, { notes });
      toast({
        title: "Notes Updated",
        description: "Lead notes have been saved",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Enhanced Leads Pipeline</h2>
          <p className="text-gray-600">AI-powered lead management with smart follow-ups</p>
        </div>
        <AddButton
          label="Add Lead"
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 text-white"
        />
      </div>

      {/* Add Lead Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Lead</CardTitle>
            <CardDescription>Enter client information and initial details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Client Name</label>
                <Input
                  value={newLead.clientName}
                  onChange={(e) => setNewLead({...newLead, clientName: e.target.value})}
                  placeholder="e.g., Priya & Rajesh"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Phone Number</label>
                <Input
                  value={newLead.contactPhone}
                  onChange={(e) => setNewLead({...newLead, contactPhone: e.target.value})}
                  placeholder="+91 9876543210"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  value={newLead.contactEmail}
                  onChange={(e) => setNewLead({...newLead, contactEmail: e.target.value})}
                  placeholder="client@email.com"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Event Type</label>
                <Select 
                  value={newLead.eventType}
                  onValueChange={(value) => setNewLead({...newLead, eventType: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select event type..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Traditional Wedding">Traditional Wedding</SelectItem>
                    <SelectItem value="Beach Wedding">Beach Wedding</SelectItem>
                    <SelectItem value="Palace Wedding">Palace Wedding</SelectItem>
                    <SelectItem value="Garden Wedding">Garden Wedding</SelectItem>
                    <SelectItem value="Royal Wedding">Royal Wedding</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Event Date</label>
                <Input
                  type="date"
                  value={newLead.eventDate}
                  onChange={(e) => setNewLead({...newLead, eventDate: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Budget Estimate</label>
                <Input
                  value={newLead.budgetEstimate}
                  onChange={(e) => setNewLead({...newLead, budgetEstimate: e.target.value})}
                  placeholder="2500000"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddLead} className="bg-blue-600 text-white">
                Add Lead
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leads Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {leads.map((lead) => {
          const urgency = getUrgencyLevel(lead);
          return (
            <Card 
              key={lead.id} 
              className={`cursor-pointer transition-all hover:shadow-lg ${
                urgency === 'high' ? 'border-red-200 bg-red-50' :
                urgency === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                'border-gray-200'
              }`}
              onClick={() => setSelectedLead(lead)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{lead.clientName}</h3>
                    <p className="text-sm text-gray-600">{lead.eventType}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={getStageColor(lead.currentStage)}>
                      {lead.currentStage}
                    </Badge>
                    {urgency === 'high' && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        Urgent
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span>₹{parseInt(lead.budgetEstimate).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span>{new Date(lead.eventDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-purple-600" />
                    <span>{lead.probability}% probability</span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Phone className="w-3 h-3 mr-1" />
                    Call
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <MessageSquare className="w-3 h-3 mr-1" />
                    WhatsApp
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <Mail className="w-3 h-3 mr-1" />
                    Email
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{selectedLead.clientName} - Details</span>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setSelectedLead(null)}
              >
                Close
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Quick Actions */}
            <div className="flex gap-2">
              <Button size="sm" className="bg-green-600 text-white">
                <Phone className="w-4 h-4 mr-2" />
                Call Now
              </Button>
              <Button size="sm" className="bg-green-500 text-white">
                <MessageSquare className="w-4 h-4 mr-2" />
                WhatsApp
              </Button>
              <Button size="sm" variant="outline">
                <Mail className="w-4 h-4 mr-2" />
                Send Email
              </Button>
              <Button size="sm" variant="outline">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Follow-up
              </Button>
            </div>

            {/* Notes Section with AI */}
            <div className="space-y-4">
              <h4 className="font-medium">Notes & Communication</h4>
              <Textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add notes about this client..."
                className="min-h-[100px]"
              />
              
              {/* AI Suggestion Engine */}
              <AISuggestionEngine
                inputText={noteText}
                onSuggestionApply={(suggestion) => setNoteText(suggestion)}
                context="notes"
                clientData={{
                  name: selectedLead.clientName,
                  budget: selectedLead.budgetEstimate,
                  stage: selectedLead.currentStage,
                  preferences: [selectedLead.eventType]
                }}
              />
              
              <Button 
                onClick={() => handleUpdateNotes(selectedLead.id, noteText)}
                className="bg-blue-600 text-white"
              >
                Save Notes
              </Button>
            </div>

            {/* Follow-up Section */}
            <div className="space-y-4">
              <h4 className="font-medium">Quick Follow-up</h4>
              <Textarea
                value={followUpText}
                onChange={(e) => setFollowUpText(e.target.value)}
                placeholder="Compose follow-up message..."
                className="min-h-[100px]"
              />
              
              <AISuggestionEngine
                inputText={followUpText}
                onSuggestionApply={(suggestion) => setFollowUpText(suggestion)}
                context="whatsapp"
                clientData={{
                  name: selectedLead.clientName,
                  budget: selectedLead.budgetEstimate,
                  stage: selectedLead.currentStage
                }}
              />
              
              <div className="flex gap-2">
                <Button className="bg-green-600 text-white">
                  Send WhatsApp
                </Button>
                <Button variant="outline">
                  Send Email
                </Button>
                <Button variant="outline">
                  Schedule for Later
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}