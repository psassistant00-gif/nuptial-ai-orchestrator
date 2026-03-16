import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Sparkles, 
  MessageSquare, 
  CheckCircle2, 
  AlertCircle, 
  Clock,
  Copy,
  RefreshCw,
  Users
} from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function RSVPAssistant() {
  const { weddingId } = useParams();
  const navigate = useNavigate();
  const [wedding, setWedding] = useState(null);
  const [message, setMessage] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [guests, setGuests] = useState([]);
  const [selectedGuestId, setSelectedGuestId] = useState('');
  const [followUps, setFollowUps] = useState([]);
  const [loadingFollowUps, setLoadingFollowUps] = useState(false);

  useEffect(() => {
    fetchWedding();
    fetchGuests();
    fetchFollowUps();
  }, [weddingId]);

  const fetchWedding = async () => {
    try {
      const response = await axios.get(`${API}/weddings/${weddingId}`);
      setWedding(response.data);
    } catch (error) {
      toast.error('Failed to fetch wedding details');
    }
  };

  const fetchGuests = async () => {
    try {
      const response = await axios.get(`${API}/guests/${weddingId}`);
      setGuests(response.data);
    } catch (error) {
      toast.error('Failed to fetch guests');
    }
  };

  const fetchFollowUps = async () => {
    setLoadingFollowUps(true);
    try {
      const response = await axios.get(`${API}/rsvp/follow-ups/${weddingId}`);
      setFollowUps(response.data.follow_ups);
    } catch (error) {
      toast.error('Failed to fetch follow-ups');
    } finally {
      setLoadingFollowUps(false);
    }
  };

  const handleAnalyze = async () => {
    if (!message.trim()) {
      toast.error('Please paste a WhatsApp message');
      return;
    }

    setAnalyzing(true);
    try {
      const response = await axios.post(`${API}/rsvp/analyze`, {
        message: message,
        wedding_id: weddingId,
        existing_guest_id: selectedGuestId || null
      });
      setAnalysis(response.data);
      toast.success('Message analyzed successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpdateGuest = async () => {
    if (!selectedGuestId || selectedGuestId === 'none') {
      toast.error('Please select a guest to update');
      return;
    }

    try {
      await axios.post(`${API}/rsvp/update-guest`, {
        wedding_id: weddingId,
        guest_id: selectedGuestId,
        analysis_data: analysis
      }, {
        params: { wedding_id: weddingId, guest_id: selectedGuestId }
      });
      toast.success('Guest record updated!');
      fetchGuests();
      fetchFollowUps();
    } catch (error) {
      toast.error('Failed to update guest');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      default: return 'secondary';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return <AlertCircle className="w-4 h-4" />;
      case 'medium': return <Clock className="w-4 h-4" />;
      default: return <CheckCircle2 className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border/50 bg-card">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button 
              data-testid="back-button"
              onClick={() => navigate('/dashboard')} 
              variant="ghost" 
              size="icon"
              className="rounded-none"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="text-2xl font-serif tracking-tight">{wedding?.title}</div>
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">
                RSVP Intelligence Assistant
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-sm font-mono">AI-Powered</span>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <Tabs defaultValue="analyzer" className="w-full">
          <TabsList className="grid w-full grid-cols-2 rounded-none mb-8">
            <TabsTrigger 
              data-testid="analyzer-tab"
              value="analyzer" 
              className="rounded-none font-mono text-xs uppercase tracking-wider"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Message Analyzer
            </TabsTrigger>
            <TabsTrigger 
              data-testid="followups-tab"
              value="followups" 
              className="rounded-none font-mono text-xs uppercase tracking-wider"
            >
              <Users className="w-4 h-4 mr-2" />
              Follow-Up Tracker
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analyzer">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Section */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-6 pb-2">
                  <CardTitle className="text-xl font-serif">WhatsApp Message</CardTitle>
                  <p className="text-sm text-muted-foreground font-sans mt-2">
                    Paste the guest's WhatsApp message below for instant analysis
                  </p>
                </CardHeader>
                <CardContent className="p-6 pt-4 space-y-4">
                  <div>
                    <Label htmlFor="message" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                      Paste Message
                    </Label>
                    <Textarea
                      data-testid="message-input"
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Hi! We're so excited for the wedding. We'll be attending with our 2 kids. Our flight lands on Dec 10th at 3:30 PM (AI 234). We'll need hotel accommodation and airport pickup. Thanks!"
                      className="rounded-none min-h-[200px] font-sans mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="guest-select" className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                      Link to Existing Guest (Optional)
                    </Label>
                    <Select value={selectedGuestId} onValueChange={setSelectedGuestId}>
                      <SelectTrigger data-testid="guest-select" className="rounded-none h-12 mt-2">
                        <SelectValue placeholder="Select guest..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None - New Guest</SelectItem>
                        {guests.map(guest => (
                          <SelectItem key={guest.id} value={guest.id}>
                            {guest.name} {guest.email && `(${guest.email})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    data-testid="analyze-button"
                    onClick={handleAnalyze}
                    disabled={analyzing || !message.trim()}
                    className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
                  >
                    {analyzing ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Analyze Message
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Analysis Results */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-6 pb-2">
                  <CardTitle className="text-xl font-serif">Analysis Results</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-4">
                  {!analysis ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-20" strokeWidth={1} />
                      <p className="font-sans">Paste a message and click "Analyze" to see results</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Extracted Information */}
                      <div>
                        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                          Extracted Information
                        </div>
                        <div className="space-y-3 bg-muted/30 p-4 rounded-sm">
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="text-muted-foreground">Guest Name:</span>
                            <span className="font-semibold">{analysis.guest_name}</span>
                            
                            <span className="text-muted-foreground">RSVP Status:</span>
                            <Badge variant={analysis.rsvp_status === 'Attending' ? 'default' : 'secondary'}>
                              {analysis.rsvp_status}
                            </Badge>
                            
                            <span className="text-muted-foreground">Number of Guests:</span>
                            <span className="font-mono">{analysis.number_of_guests || 'Not specified'}</span>
                            
                            <span className="text-muted-foreground">Arrival Date:</span>
                            <span className="font-mono">{analysis.arrival_date || 'Not provided'}</span>
                            
                            <span className="text-muted-foreground">Arrival Time:</span>
                            <span className="font-mono">{analysis.arrival_time || 'Not provided'}</span>
                            
                            <span className="text-muted-foreground">Flight/Train:</span>
                            <span className="font-mono">{analysis.flight_train_details || 'Not provided'}</span>
                            
                            <span className="text-muted-foreground">Hotel Required:</span>
                            <span>{analysis.hotel_required}</span>
                            
                            <span className="text-muted-foreground">Pickup Required:</span>
                            <span>{analysis.pickup_required}</span>
                          </div>
                          
                          {analysis.special_requests && (
                            <div className="pt-2 border-t border-border/50">
                              <span className="text-muted-foreground text-xs">Special Requests:</span>
                              <p className="text-sm mt-1">{analysis.special_requests}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Current Stage */}
                      <div>
                        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                          RSVP Stage
                        </div>
                        <div className="bg-primary/10 p-4 rounded-sm">
                          <div className="text-lg font-serif">{analysis.current_stage}</div>
                        </div>
                      </div>

                      {/* Recommended Action */}
                      <div>
                        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                          Recommended Action
                        </div>
                        <div className="bg-accent p-4 rounded-sm">
                          <p className="text-sm font-sans">{analysis.recommended_action}</p>
                        </div>
                      </div>

                      {/* Missing Information */}
                      {analysis.missing_information && analysis.missing_information.length > 0 && (
                        <div>
                          <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                            Missing Information
                          </div>
                          <div className="space-y-2">
                            {analysis.missing_information.map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-sm">
                                <AlertCircle className="w-4 h-4 text-yellow-600" />
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Google Sheets Format */}
                      <div>
                        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">
                          Google Sheets Format
                        </div>
                        <div className="relative">
                          <div className="bg-muted p-3 rounded-sm font-mono text-xs overflow-x-auto">
                            {analysis.sheet_row_format}
                          </div>
                          <Button
                            data-testid="copy-sheet-format"
                            onClick={() => copyToClipboard(analysis.sheet_row_format)}
                            size="sm"
                            variant="ghost"
                            className="absolute top-2 right-2 rounded-none"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Update Guest Button */}
                      {selectedGuestId && selectedGuestId !== 'none' && (
                        <Button
                          data-testid="update-guest-button"
                          onClick={handleUpdateGuest}
                          className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Update Guest Record
                        </Button>
                      )}

                      {/* Generate Reply Button */}
                      <Button
                        data-testid="generate-reply-button"
                        onClick={async () => {
                          try {
                            const response = await axios.post(`${API}/rsvp/generate-reply`, {
                              analysis: analysis,
                              guest_name: analysis.guest_name,
                              missing_info: analysis.missing_information
                            });
                            const reply = response.data.suggested_reply;
                            
                            // Show reply in a nice format
                            toast.success('Reply generated!');
                            
                            // Copy to clipboard
                            navigator.clipboard.writeText(reply);
                            
                            // Show in modal or alert
                            alert(`Suggested WhatsApp Reply (copied to clipboard):\n\n${reply}`);
                          } catch (error) {
                            toast.error('Failed to generate reply');
                          }
                        }}
                        variant="outline"
                        className="w-full rounded-none font-mono uppercase tracking-widest text-xs h-12"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate WhatsApp Reply
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="followups">
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="rounded-none border border-border/50">
                  <CardContent className="p-6">
                    <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">
                      High Priority
                    </div>
                    <div className="text-3xl font-serif text-red-600">
                      {followUps.filter(f => f.priority === 'high').length}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Needs immediate attention</p>
                  </CardContent>
                </Card>
                <Card className="rounded-none border border-border/50">
                  <CardContent className="p-6">
                    <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">
                      Medium Priority
                    </div>
                    <div className="text-3xl font-serif text-yellow-600">
                      {followUps.filter(f => f.priority === 'medium').length}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Follow up soon</p>
                  </CardContent>
                </Card>
                <Card className="rounded-none border border-border/50">
                  <CardContent className="p-6">
                    <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">
                      Total Follow-Ups
                    </div>
                    <div className="text-3xl font-serif">
                      {followUps.length}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Guests requiring action</p>
                  </CardContent>
                </Card>
              </div>

              {/* Refresh Button */}
              <div className="flex justify-end">
                <Button
                  data-testid="refresh-followups"
                  onClick={fetchFollowUps}
                  disabled={loadingFollowUps}
                  variant="outline"
                  className="rounded-none font-mono uppercase tracking-widest text-xs"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loadingFollowUps ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>

              {/* Follow-Up List */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-6 pb-2">
                  <CardTitle className="text-xl font-serif">Follow-Up Queue</CardTitle>
                  <p className="text-sm text-muted-foreground font-sans mt-2">
                    Guests requiring follow-up sorted by priority
                  </p>
                </CardHeader>
                <CardContent className="p-6 pt-4">
                  {followUps.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <CheckCircle2 className="w-16 h-16 mx-auto mb-4 opacity-20" strokeWidth={1} />
                      <p className="font-sans">No follow-ups needed! All guests are up to date.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {followUps.map((followUp) => (
                        <div 
                          key={followUp.guest_id}
                          data-testid={`followup-${followUp.guest_id}`}
                          className="border border-border/50 p-4 rounded-sm hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-serif text-lg">{followUp.guest_name}</h3>
                                <Badge variant={getPriorityColor(followUp.priority)}>
                                  <span className="flex items-center gap-1">
                                    {getPriorityIcon(followUp.priority)}
                                    {followUp.priority}
                                  </span>
                                </Badge>
                              </div>
                              {followUp.email && (
                                <p className="text-sm text-muted-foreground">{followUp.email}</p>
                              )}
                              {followUp.phone && (
                                <p className="text-sm text-muted-foreground">{followUp.phone}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-mono text-muted-foreground">
                                {followUp.days_since_added} days ago
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm">
                              <AlertCircle className="w-4 h-4 text-muted-foreground" />
                              <span className="text-muted-foreground">Reason:</span>
                              <span>{followUp.reason}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Sparkles className="w-4 h-4 text-primary" />
                              <span className="text-muted-foreground">Suggested Action:</span>
                              <span className="font-medium">{followUp.suggested_action}</span>
                            </div>
                          </div>
                          
                          <div className="mt-4 flex gap-2">
                            <Button
                              data-testid={`view-guest-${followUp.guest_id}`}
                              onClick={() => navigate(`/guests/${weddingId}`)}
                              variant="outline"
                              size="sm"
                              className="rounded-none font-mono uppercase tracking-wider text-xs"
                            >
                              View Guest
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
