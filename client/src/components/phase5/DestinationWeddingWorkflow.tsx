import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { AddButton } from '@/components/shared/AddButton';
import { 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  Clock, 
  Lock, 
  Eye, 
  EyeOff,
  Star,
  Shield,
  CheckCircle,
  AlertTriangle,
  Plane,
  Hotel,
  Camera,
  Utensils,
  Music
} from 'lucide-react';

interface VenueOption {
  id: string;
  name: string;
  location: string;
  type: 'Palace' | 'Beach Resort' | 'Heritage Hotel' | 'Garden Villa' | 'Private Estate';
  capacity: {
    min: number;
    max: number;
  };
  priceRange: {
    min: number;
    max: number;
  };
  amenities: string[];
  availability: string[];
  images: string[];
  description: string;
  isRevealed: boolean;
  paymentGate: {
    minDeposit: number;
    revealFee: number;
    bookingDeposit: number;
  };
}

interface WorkflowStep {
  id: string;
  title: string;
  status: 'pending' | 'in-progress' | 'completed' | 'blocked';
  dependencies: string[];
  estimatedDays: number;
  assignedTo: string;
  tasks: WorkflowTask[];
}

interface WorkflowTask {
  id: string;
  title: string;
  completed: boolean;
  notes?: string;
  dueDate?: string;
}

interface CallbackAutomation {
  id: string;
  name: string;
  trigger: 'venue_revealed' | 'payment_received' | 'contract_signed' | 'timeline_milestone';
  action: 'send_followup' | 'schedule_call' | 'send_document' | 'update_status';
  delay: number; // hours
  template: string;
  active: boolean;
}

export function DestinationWeddingWorkflow() {
  const [selectedVenue, setSelectedVenue] = useState<VenueOption | null>(null);
  const [activeWorkflow, setActiveWorkflow] = useState<string>('venue-selection');
  const [paymentGateOpen, setPaymentGateOpen] = useState(false);

  const [venues] = useState<VenueOption[]>([
    {
      id: '1',
      name: 'Mystique Palace Udaipur',
      location: 'Udaipur, Rajasthan',
      type: 'Palace',
      capacity: { min: 150, max: 500 },
      priceRange: { min: 2500000, max: 8000000 },
      amenities: ['Lake View', 'Heritage Architecture', 'Royal Suites', 'Traditional Decor', 'Multi-venue Options'],
      availability: ['2025-11-15', '2025-12-20', '2026-02-14'],
      images: ['palace1.jpg', 'palace2.jpg'],
      description: 'Exclusive heritage palace overlooking Lake Pichola with regal architecture and luxury amenities.',
      isRevealed: false,
      paymentGate: {
        minDeposit: 50000,
        revealFee: 15000,
        bookingDeposit: 500000
      }
    },
    {
      id: '2',
      name: 'Seaside Paradise Resort',
      location: 'Goa',
      type: 'Beach Resort',
      capacity: { min: 80, max: 300 },
      priceRange: { min: 1500000, max: 5000000 },
      amenities: ['Beach Access', 'Ocean View', 'Spa Services', 'Water Sports', 'Sunset Ceremony Deck'],
      availability: ['2025-10-10', '2025-12-15', '2026-01-20'],
      images: ['beach1.jpg', 'beach2.jpg'],
      description: 'Stunning beachfront resort with pristine sands and luxury accommodation for destination weddings.',
      isRevealed: false,
      paymentGate: {
        minDeposit: 30000,
        revealFee: 10000,
        bookingDeposit: 300000
      }
    },
    {
      id: '3',
      name: 'Garden Estate Kerala',
      location: 'Kumarakom, Kerala',
      type: 'Garden Villa',
      capacity: { min: 50, max: 200 },
      priceRange: { min: 1200000, max: 3500000 },
      amenities: ['Backwater Views', 'Traditional Kerala Architecture', 'Spice Gardens', 'Boat Access', 'Ayurvedic Spa'],
      availability: ['2025-09-25', '2025-11-30', '2026-01-15'],
      images: ['kerala1.jpg', 'kerala2.jpg'],
      description: 'Serene backwater estate with traditional Kerala charm and modern luxury amenities.',
      isRevealed: true, // Already revealed for demo
      paymentGate: {
        minDeposit: 25000,
        revealFee: 8000,
        bookingDeposit: 250000
      }
    }
  ]);

  const [workflowSteps] = useState<WorkflowStep[]>([
    {
      id: '1',
      title: 'Venue Selection & Reveal',
      status: 'in-progress',
      dependencies: [],
      estimatedDays: 7,
      assignedTo: 'Lead Planner',
      tasks: [
        { id: '1-1', title: 'Initial venue research', completed: true },
        { id: '1-2', title: 'Client preference mapping', completed: true },
        { id: '1-3', title: 'Venue options curation', completed: false },
        { id: '1-4', title: 'Payment gate setup', completed: false }
      ]
    },
    {
      id: '2',
      title: 'Contract & Payment Processing',
      status: 'pending',
      dependencies: ['1'],
      estimatedDays: 5,
      assignedTo: 'Finance Team',
      tasks: [
        { id: '2-1', title: 'Contract preparation', completed: false },
        { id: '2-2', title: 'Payment schedule setup', completed: false },
        { id: '2-3', title: 'Legal review', completed: false }
      ]
    },
    {
      id: '3',
      title: 'Vendor Coordination',
      status: 'pending',
      dependencies: ['2'],
      estimatedDays: 14,
      assignedTo: 'Vendor Relations',
      tasks: [
        { id: '3-1', title: 'Catering vendor selection', completed: false },
        { id: '3-2', title: 'Photography team booking', completed: false },
        { id: '3-3', title: 'Decoration planning', completed: false },
        { id: '3-4', title: 'Transportation arrangements', completed: false }
      ]
    },
    {
      id: '4',
      title: 'Guest Management & Logistics',
      status: 'pending',
      dependencies: ['2'],
      estimatedDays: 21,
      assignedTo: 'Logistics Team',
      tasks: [
        { id: '4-1', title: 'Guest accommodation booking', completed: false },
        { id: '4-2', title: 'Travel arrangements', completed: false },
        { id: '4-3', title: 'Welcome package preparation', completed: false },
        { id: '4-4', title: 'Local experience curation', completed: false }
      ]
    }
  ]);

  const [callbackAutomations] = useState<CallbackAutomation[]>([
    {
      id: '1',
      name: 'Venue Reveal Follow-up',
      trigger: 'venue_revealed',
      action: 'schedule_call',
      delay: 2,
      template: 'Schedule consultation call within 2 hours of venue reveal',
      active: true
    },
    {
      id: '2',
      name: 'Payment Confirmation',
      trigger: 'payment_received',
      action: 'send_document',
      delay: 1,
      template: 'Send booking confirmation and next steps document',
      active: true
    },
    {
      id: '3',
      name: 'Contract Signing Reminder',
      trigger: 'timeline_milestone',
      action: 'send_followup',
      delay: 48,
      template: 'Reminder to complete contract signing process',
      active: true
    }
  ]);

  const revealVenue = (venueId: string) => {
    const venue = venues.find(v => v.id === venueId);
    if (venue && !venue.isRevealed) {
      setPaymentGateOpen(true);
      setSelectedVenue(venue);
    }
  };

  const processPayment = (amount: number) => {
    if (selectedVenue) {
      selectedVenue.isRevealed = true;
      setPaymentGateOpen(false);
      // Trigger callback automation
      console.log('Venue revealed, triggering callback automation');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Palace': return 'bg-purple-100 text-purple-800';
      case 'Beach Resort': return 'bg-blue-100 text-blue-800';
      case 'Heritage Hotel': return 'bg-amber-100 text-amber-800';
      case 'Garden Villa': return 'bg-green-100 text-green-800';
      case 'Private Estate': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Destination Wedding Workflow</h2>
          <p className="text-gray-600">Venue reveals, payment gates, and automated callback system</p>
        </div>
        <div className="flex gap-2">
          <AddButton
            label="Add Venue"
            onClick={() => console.log('Add venue')}
            className="bg-purple-600 text-white"
            icon={<MapPin className="w-4 h-4" />}
          />
          <AddButton
            label="Create Workflow"
            onClick={() => console.log('Create workflow')}
            variant="outline"
          />
        </div>
      </div>

      <Tabs value={activeWorkflow} onValueChange={setActiveWorkflow} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="venue-selection">Venue Selection</TabsTrigger>
          <TabsTrigger value="workflow-steps">Workflow Steps</TabsTrigger>
          <TabsTrigger value="payment-gates">Payment Gates</TabsTrigger>
          <TabsTrigger value="automations">Callback Automations</TabsTrigger>
        </TabsList>

        <TabsContent value="venue-selection" className="space-y-6">
          {/* Venue Options */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {venues.map((venue) => (
              <Card key={venue.id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {venue.isRevealed ? (
                        <Eye className="w-5 h-5 text-green-600" />
                      ) : (
                        <EyeOff className="w-5 h-5 text-gray-400" />
                      )}
                      <CardTitle className={venue.isRevealed ? 'text-lg' : 'text-lg blur-sm'}>
                        {venue.isRevealed ? venue.name : 'Luxury Venue Option'}
                      </CardTitle>
                    </div>
                    <Badge className={getTypeColor(venue.type)}>
                      {venue.type}
                    </Badge>
                  </div>
                  <CardDescription>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span className={venue.isRevealed ? '' : 'blur-sm'}>
                        {venue.isRevealed ? venue.location : 'Premium Location'}
                      </span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Venue Details */}
                  <div className={`space-y-2 ${venue.isRevealed ? '' : 'blur-sm'}`}>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>Capacity: {venue.capacity.min}-{venue.capacity.max}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        <span>₹{(venue.priceRange.min / 100000).toFixed(1)}L - ₹{(venue.priceRange.max / 100000).toFixed(1)}L</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600">{venue.description}</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {venue.amenities.slice(0, 3).map((amenity, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {amenity}
                        </Badge>
                      ))}
                      {venue.amenities.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{venue.amenities.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {venue.isRevealed ? (
                      <>
                        <Button size="sm" className="bg-green-600 text-white flex-1">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Book Now
                        </Button>
                        <Button size="sm" variant="outline">
                          <Calendar className="w-3 h-3 mr-1" />
                          Check Dates
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button 
                          size="sm" 
                          onClick={() => revealVenue(venue.id)}
                          className="bg-purple-600 text-white flex-1"
                        >
                          <Lock className="w-3 h-3 mr-1" />
                          Reveal Venue (₹{venue.paymentGate.revealFee.toLocaleString()})
                        </Button>
                        <Button size="sm" variant="outline">
                          <Star className="w-3 h-3 mr-1" />
                          Preview
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Payment Gate Status */}
                  {!venue.isRevealed && (
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded text-sm">
                      <div className="flex items-center gap-2 text-orange-800">
                        <Shield className="w-4 h-4" />
                        <span className="font-medium">Payment Gate Protected</span>
                      </div>
                      <p className="text-orange-700 mt-1">
                        Pay ₹{venue.paymentGate.revealFee.toLocaleString()} to unlock venue details and exclusive access
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Payment Gate Modal */}
          {paymentGateOpen && selectedVenue && (
            <Card className="border-2 border-purple-200">
              <CardHeader className="bg-purple-50">
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Venue Reveal Payment Gate
                </CardTitle>
                <CardDescription>
                  Secure payment to unlock exclusive venue details and booking access
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">What You'll Get:</h4>
                    <ul className="space-y-1 text-sm text-gray-600">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        Complete venue name and exact location
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        High-resolution venue photos
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        Detailed pricing and package options
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        Direct contact with venue manager
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        Priority booking status
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Payment Details:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Reveal Fee:</span>
                        <span className="font-medium">₹{selectedVenue.paymentGate.revealFee.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Processing Fee:</span>
                        <span className="font-medium">₹500</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-medium">
                        <span>Total:</span>
                        <span>₹{(selectedVenue.paymentGate.revealFee + 500).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => processPayment(selectedVenue.paymentGate.revealFee)}
                    className="bg-green-600 text-white flex-1"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Process Payment & Reveal
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setPaymentGateOpen(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="workflow-steps" className="space-y-6">
          <div className="space-y-4">
            {workflowSteps.map((step) => (
              <Card key={step.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-sm font-medium">
                        {step.id}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{step.title}</CardTitle>
                        <CardDescription>
                          <div className="flex items-center gap-4 mt-1">
                            <Badge className={getStatusColor(step.status)}>
                              {step.status.replace('-', ' ')}
                            </Badge>
                            <span className="flex items-center gap-1 text-sm">
                              <Clock className="w-3 h-3" />
                              {step.estimatedDays} days
                            </span>
                            <span className="flex items-center gap-1 text-sm">
                              <Users className="w-3 h-3" />
                              {step.assignedTo}
                            </span>
                          </div>
                        </CardDescription>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Edit Step
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <h4 className="font-medium">Tasks:</h4>
                    {step.tasks.map((task) => (
                      <div key={task.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => {
                            task.completed = !task.completed;
                            // Update state
                          }}
                          className="w-4 h-4"
                        />
                        <span className={`flex-1 ${task.completed ? 'line-through text-gray-500' : ''}`}>
                          {task.title}
                        </span>
                        {task.dueDate && (
                          <Badge variant="outline" className="text-xs">
                            Due: {task.dueDate}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payment-gates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment Gate Configuration</CardTitle>
              <CardDescription>
                Set up secure payment checkpoints for venue reveals and booking confirmations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Lock className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <div className="text-lg font-semibold">₹10K - ₹25K</div>
                    <div className="text-sm text-gray-600">Venue Reveal Fee Range</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Shield className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <div className="text-lg font-semibold">₹2L - ₹10L</div>
                    <div className="text-sm text-gray-600">Booking Deposit Range</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <CheckCircle className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <div className="text-lg font-semibold">98.2%</div>
                    <div className="text-sm text-gray-600">Payment Success Rate</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automations" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Callback Automations</CardTitle>
                <AddButton
                  label="Add Automation"
                  onClick={() => console.log('Add automation')}
                  variant="outline"
                />
              </div>
              <CardDescription>
                Automated follow-up actions triggered by client interactions and milestones
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {callbackAutomations.map((automation) => (
                <div key={automation.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{automation.name}</h4>
                    <p className="text-sm text-gray-600">
                      When {automation.trigger.replace('_', ' ')} → {automation.action.replace('_', ' ')} 
                      (after {automation.delay}h)
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{automation.template}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch 
                      checked={automation.active}
                      onCheckedChange={(checked) => {
                        automation.active = checked;
                      }}
                    />
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}