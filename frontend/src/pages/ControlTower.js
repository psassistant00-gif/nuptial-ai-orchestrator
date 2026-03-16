import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Users, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Plane,
  Car,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Calendar,
  MessageSquare,
  Shield,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ControlTower() {
  const { weddingId } = useParams();
  const navigate = useNavigate();
  const [wedding, setWedding] = useState(null);
  const [controlData, setControlData] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchWedding();
    fetchControlTowerData();
    fetchRiskData();
    fetchAnalytics();
    
    // Auto-refresh every 2 minutes
    const interval = setInterval(() => {
      if (autoRefresh) {
        fetchControlTowerData();
        fetchRiskData();
        fetchAnalytics();
      }
    }, 120000);
    
    return () => clearInterval(interval);
  }, [weddingId, autoRefresh]);

  const fetchWedding = async () => {
    try {
      const response = await axios.get(`${API}/weddings/${weddingId}`);
      setWedding(response.data);
    } catch (error) {
      toast.error('Failed to fetch wedding details');
    }
  };

  const fetchControlTowerData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/rsvp/control-tower/${weddingId}`);
      setControlData(response.data);
    } catch (error) {
      toast.error('Failed to fetch control tower data');
    } finally {
      setLoading(false);
    }
  };

  const fetchRiskData = async () => {
    try {
      const response = await axios.post(`${API}/rsvp/risk-detection/${weddingId}`);
      setRiskData(response.data);
    } catch (error) {
      console.error('Risk detection failed:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API}/rsvp/analytics/${weddingId}`);
      setAnalyticsData(response.data);
    } catch (error) {
      console.error('Analytics fetch failed:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'default';
      case 'pending': return 'secondary';
      case 'declined': return 'destructive';
      default: return 'outline';
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      default: return 'secondary';
    }
  };

  if (!controlData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <nav className="border-b border-border/50 bg-card sticky top-0 z-50">
        <div className="max-w-full px-6 md:px-12 py-4 flex justify-between items-center">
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
              <div className="text-xl font-serif tracking-tight">{wedding?.title}</div>
              <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-1">
                RSVP Control Tower
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-xs font-mono">{autoRefresh ? 'Live' : 'Paused'}</span>
            </div>
            <Button
              data-testid="refresh-button"
              onClick={() => {
                fetchControlTowerData();
                fetchRiskData();
              }}
              disabled={loading}
              variant="outline"
              size="sm"
              className="rounded-none font-mono uppercase tracking-wider text-xs"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-full px-6 md:px-12 py-8">
        {/* Top Section: Wedding Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
          <Card data-testid="total-guests-card" className="rounded-none border border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" strokeWidth={1.5} />
                <div>
                  <div className="text-2xl font-serif">{controlData.summary.total_guests}</div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Total Guests</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-green-600" strokeWidth={1.5} />
                <div>
                  <div className="text-2xl font-serif text-green-600">{controlData.summary.rsvp_confirmed}</div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Confirmed</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Clock className="w-8 h-8 text-yellow-600" strokeWidth={1.5} />
                <div>
                  <div className="text-2xl font-serif text-yellow-600">{controlData.summary.awaiting_response}</div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Awaiting</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-red-600" strokeWidth={1.5} />
                <div>
                  <div className="text-2xl font-serif text-red-600">{controlData.summary.not_attending}</div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Declined</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Plane className="w-8 h-8 text-blue-600" strokeWidth={1.5} />
                <div>
                  <div className="text-2xl font-serif text-blue-600">{controlData.summary.travel_pending}</div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Travel Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Car className="w-8 h-8 text-purple-600" strokeWidth={1.5} />
                <div>
                  <div className="text-2xl font-serif text-purple-600">{controlData.summary.pickups_required}</div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Pickups</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-primary" strokeWidth={1.5} />
                <div>
                  <div className="text-2xl font-serif">{controlData.summary.total_people}</div>
                  <div className="text-xs font-mono uppercase text-muted-foreground">Total People</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts Panel */}
        {controlData.alerts && controlData.alerts.length > 0 && (
          <Card className="rounded-none border border-red-500/50 bg-red-50/10 mb-8">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-lg font-serif flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Operational Alerts ({controlData.alerts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {controlData.alerts.slice(0, 10).map((alert, idx) => (
                  <div 
                    key={idx}
                    className="flex items-start gap-2 p-2 bg-background/50 rounded-sm text-sm"
                  >
                    <Badge variant={alert.priority === 'high' ? 'destructive' : 'default'} className="mt-0.5">
                      {alert.priority}
                    </Badge>
                    <span className="flex-1">{alert.message}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="queue" className="w-full">
          <TabsList className="grid w-full grid-cols-5 rounded-none mb-6">
            <TabsTrigger value="queue" className="rounded-none font-mono text-xs uppercase">
              <MessageSquare className="w-4 h-4 mr-2" />
              Message Queue
            </TabsTrigger>
            <TabsTrigger value="operations" className="rounded-none font-mono text-xs uppercase">
              <Users className="w-4 h-4 mr-2" />
              Guest Operations
            </TabsTrigger>
            <TabsTrigger value="timeline" className="rounded-none font-mono text-xs uppercase">
              <Calendar className="w-4 h-4 mr-2" />
              Arrival Timeline
            </TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-none font-mono text-xs uppercase">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="risks" className="rounded-none font-mono text-xs uppercase">
              <Shield className="w-4 h-4 mr-2" />
              Risk Detection
            </TabsTrigger>
          </TabsList>

          {/* Message Queue */}
          <TabsContent value="queue">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* New Messages */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-4 pb-2 bg-blue-50/30">
                  <CardTitle className="text-sm font-mono uppercase tracking-wider">
                    New Messages ({controlData.message_queue.new_messages.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2 space-y-2 max-h-96 overflow-y-auto">
                  {controlData.message_queue.new_messages.map((msg) => (
                    <div key={msg.guest_id} className="p-3 bg-card border border-border/30 rounded-sm">
                      <div className="font-semibold text-sm">{msg.guest_name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{msg.phone || 'No phone'}</div>
                      <div className="text-xs mt-2">{msg.last_message}</div>
                      <Badge variant="outline" className="mt-2 text-xs">{msg.status}</Badge>
                    </div>
                  ))}
                  {controlData.message_queue.new_messages.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">No new messages</div>
                  )}
                </CardContent>
              </Card>

              {/* Awaiting Reply */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-4 pb-2 bg-yellow-50/30">
                  <CardTitle className="text-sm font-mono uppercase tracking-wider">
                    Awaiting Reply ({controlData.message_queue.awaiting_reply.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2 space-y-2 max-h-96 overflow-y-auto">
                  {controlData.message_queue.awaiting_reply.map((msg) => (
                    <div key={msg.guest_id} className="p-3 bg-card border border-border/30 rounded-sm">
                      <div className="font-semibold text-sm">{msg.guest_name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{msg.phone || 'No phone'}</div>
                      <div className="text-xs mt-2">{msg.last_message}</div>
                      <Badge variant="secondary" className="mt-2 text-xs">{msg.status}</Badge>
                    </div>
                  ))}
                  {controlData.message_queue.awaiting_reply.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">All caught up!</div>
                  )}
                </CardContent>
              </Card>

              {/* Follow-Ups Required */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-4 pb-2 bg-red-50/30">
                  <CardTitle className="text-sm font-mono uppercase tracking-wider">
                    Follow-Ups ({controlData.message_queue.follow_ups_required.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2 space-y-2 max-h-96 overflow-y-auto">
                  {controlData.message_queue.follow_ups_required.map((msg) => (
                    <div key={msg.guest_id} className="p-3 bg-card border border-red-500/30 rounded-sm">
                      <div className="font-semibold text-sm">{msg.guest_name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{msg.phone || 'No phone'}</div>
                      <div className="text-xs mt-2">{msg.last_message}</div>
                      <Badge variant="destructive" className="mt-2 text-xs">{msg.status}</Badge>
                    </div>
                  ))}
                  {controlData.message_queue.follow_ups_required.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">No urgent follow-ups</div>
                  )}
                </CardContent>
              </Card>

              {/* Travel Details Missing */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-4 pb-2 bg-purple-50/30">
                  <CardTitle className="text-sm font-mono uppercase tracking-wider">
                    Travel Missing ({controlData.message_queue.travel_details_missing.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2 space-y-2 max-h-96 overflow-y-auto">
                  {controlData.message_queue.travel_details_missing.map((msg) => (
                    <div key={msg.guest_id} className="p-3 bg-card border border-border/30 rounded-sm">
                      <div className="font-semibold text-sm">{msg.guest_name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{msg.phone || 'No phone'}</div>
                      <div className="text-xs mt-2">{msg.last_message}</div>
                      <Badge variant="default" className="mt-2 text-xs">{msg.status}</Badge>
                    </div>
                  ))}
                  {controlData.message_queue.travel_details_missing.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground text-sm">All travel details collected</div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Guest Operations Table */}
          <TabsContent value="operations">
            <Card className="rounded-none border border-border/50">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50 sticky top-0">
                      <tr className="border-b border-border/50">
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Guest</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Phone</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Status</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Count</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Arrival</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Flight</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Hotel</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground">Pickup</th>
                        <th className="text-left p-3 font-mono text-xs uppercase text-muted-foreground min-w-48">Next Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {controlData.guest_operations.map((guest) => (
                        <tr key={guest.guest_id} className="border-b border-border/50 hover:bg-muted/30">
                          <td className="p-3 font-semibold">{guest.guest_name}</td>
                          <td className="p-3 text-sm font-mono">{guest.phone}</td>
                          <td className="p-3">
                            <Badge variant={getStatusColor(guest.rsvp_status)} className="text-xs">
                              {guest.rsvp_status}
                            </Badge>
                          </td>
                          <td className="p-3 text-center font-mono">{guest.guest_count}</td>
                          <td className="p-3 font-mono text-sm">
                            <div>{guest.arrival_date}</div>
                            <div className="text-xs text-muted-foreground">{guest.arrival_time}</div>
                          </td>
                          <td className="p-3 font-mono text-sm">{guest.flight_details}</td>
                          <td className="p-3 text-sm">{guest.hotel_required}</td>
                          <td className="p-3 text-sm">{guest.pickup_required}</td>
                          <td className="p-3 text-sm">{guest.next_action}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Arrival Timeline */}
          <TabsContent value="timeline">
            <Card className="rounded-none border border-border/50">
              <CardHeader className="p-6 pb-2">
                <CardTitle className="text-xl font-serif">Guest Arrival Schedule</CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-4">
                {controlData.arrival_timeline.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Calendar className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>No arrival details available yet</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(
                      controlData.arrival_timeline.reduce((acc, arrival) => {
                        const date = arrival.arrival_date;
                        if (!acc[date]) acc[date] = [];
                        acc[date].push(arrival);
                        return acc;
                      }, {})
                    ).map(([date, arrivals]) => (
                      <div key={date}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="text-lg font-serif">{date}</div>
                          <div className="flex-1 h-px bg-border" />
                          <Badge variant="secondary">{arrivals.length} arrivals</Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 ml-8">
                          {arrivals.sort((a, b) => a.arrival_time.localeCompare(b.arrival_time)).map((arrival, idx) => (
                            <div key={idx} className="p-4 border border-border/50 rounded-sm bg-card">
                              <div className="flex items-start justify-between mb-2">
                                <div className="font-semibold">{arrival.guest_name}</div>
                                <div className="text-xs font-mono text-muted-foreground">{arrival.arrival_time}</div>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <Plane className="w-4 h-4" />
                                <span className="font-mono">{arrival.flight_details}</span>
                              </div>
                              <div className="flex items-center gap-3 text-xs">
                                <Badge variant="outline">{arrival.guest_count} guests</Badge>
                                {arrival.pickup_required && (
                                  <Badge variant="default">
                                    <Car className="w-3 h-3 mr-1" />
                                    Pickup
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics">
            <div className="space-y-6">
              {!analyticsData ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-primary" />
                </div>
              ) : (
                <>
                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="rounded-none border border-border/50">
                      <CardContent className="p-6">
                        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Response Rate</div>
                        <div className="text-3xl font-serif">{analyticsData.summary.response_rate}%</div>
                        <p className="text-xs text-muted-foreground mt-2">Guests who responded</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="rounded-none border border-border/50">
                      <CardContent className="p-6">
                        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Confirmation Rate</div>
                        <div className="text-3xl font-serif text-green-600">{analyticsData.summary.confirmation_rate}%</div>
                        <p className="text-xs text-muted-foreground mt-2">Said yes to attending</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="rounded-none border border-border/50">
                      <CardContent className="p-6">
                        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Travel Complete</div>
                        <div className="text-3xl font-serif text-blue-600">{analyticsData.summary.travel_completion}%</div>
                        <p className="text-xs text-muted-foreground mt-2">With travel details</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="rounded-none border border-border/50">
                      <CardContent className="p-6">
                        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Avg Response</div>
                        <div className="text-3xl font-serif">{analyticsData.summary.avg_response_days}d</div>
                        <p className="text-xs text-muted-foreground mt-2">Days to respond</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Status Breakdown */}
                  <Card className="rounded-none border border-border/50">
                    <CardHeader className="p-6 pb-2">
                      <CardTitle className="text-xl font-serif">RSVP Status Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-4">
                      <div className="grid grid-cols-3 gap-6">
                        <div className="text-center p-6 bg-green-50/30 rounded-sm">
                          <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-600" />
                          <div className="text-3xl font-serif text-green-600 mb-2">
                            {analyticsData.status_breakdown.confirmed}
                          </div>
                          <div className="text-xs font-mono uppercase text-muted-foreground">Confirmed</div>
                        </div>
                        
                        <div className="text-center p-6 bg-yellow-50/30 rounded-sm">
                          <Clock className="w-12 h-12 mx-auto mb-3 text-yellow-600" />
                          <div className="text-3xl font-serif text-yellow-600 mb-2">
                            {analyticsData.status_breakdown.pending}
                          </div>
                          <div className="text-xs font-mono uppercase text-muted-foreground">Pending</div>
                        </div>
                        
                        <div className="text-center p-6 bg-red-50/30 rounded-sm">
                          <XCircle className="w-12 h-12 mx-auto mb-3 text-red-600" />
                          <div className="text-3xl font-serif text-red-600 mb-2">
                            {analyticsData.status_breakdown.declined}
                          </div>
                          <div className="text-xs font-mono uppercase text-muted-foreground">Declined</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* RSVP Trend */}
                  <Card className="rounded-none border border-border/50">
                    <CardHeader className="p-6 pb-2">
                      <CardTitle className="text-xl font-serif">RSVP Trend Over Time</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-4">
                      {analyticsData.rsvp_trend.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No RSVP data yet
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {analyticsData.rsvp_trend.map(([date, count]) => (
                            <div key={date} className="flex items-center gap-4">
                              <div className="text-sm font-mono w-32">{date}</div>
                              <div className="flex-1 h-8 bg-muted rounded-sm overflow-hidden">
                                <div 
                                  className="h-full bg-primary flex items-center justify-end pr-2 text-xs text-white font-mono"
                                  style={{ width: `${(count / Math.max(...analyticsData.rsvp_trend.map(t => t[1]))) * 100}%` }}
                                >
                                  {count}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Arrival Distribution */}
                  <Card className="rounded-none border border-border/50">
                    <CardHeader className="p-6 pb-2">
                      <CardTitle className="text-xl font-serif">Guest Arrival Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-4">
                      {analyticsData.arrival_distribution.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No arrival data yet
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {analyticsData.arrival_distribution.map(([date, count]) => (
                            <div key={date} className="flex items-center gap-4">
                              <div className="text-sm font-mono w-32">{date}</div>
                              <div className="flex-1 h-10 bg-muted rounded-sm overflow-hidden">
                                <div 
                                  className="h-full bg-blue-600 flex items-center justify-end pr-2 text-xs text-white font-mono"
                                  style={{ width: `${(count / Math.max(...analyticsData.arrival_distribution.map(t => t[1]))) * 100}%` }}
                                >
                                  {count} guests
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </TabsContent>

          {/* Risk Detection */}
          <TabsContent value="risks">
            <div className="space-y-4">
              {/* Risk Summary */}
              {riskData && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Card className="rounded-none border border-border/50">
                    <CardContent className="p-4">
                      <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Total At Risk</div>
                      <div className="text-3xl font-serif">{riskData.summary.total}</div>
                    </CardContent>
                  </Card>
                  <Card className="rounded-none border border-red-500/50">
                    <CardContent className="p-4">
                      <div className="text-xs font-mono uppercase text-muted-foreground mb-2">High Risk</div>
                      <div className="text-3xl font-serif text-red-600">{riskData.summary.high_risk}</div>
                    </CardContent>
                  </Card>
                  <Card className="rounded-none border border-yellow-500/50">
                    <CardContent className="p-4">
                      <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Medium Risk</div>
                      <div className="text-3xl font-serif text-yellow-600">{riskData.summary.medium_risk}</div>
                    </CardContent>
                  </Card>
                  <Card className="rounded-none border border-green-500/50">
                    <CardContent className="p-4">
                      <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Low Risk</div>
                      <div className="text-3xl font-serif text-green-600">{riskData.summary.low_risk}</div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Risk Assessments */}
              <Card className="rounded-none border border-border/50">
                <CardHeader className="p-6 pb-2">
                  <CardTitle className="text-xl font-serif flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    AI Risk Assessments
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-4">
                  {!riskData || riskData.risk_assessments.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <CheckCircle2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
                      <p>No guests at risk - all looking good!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {riskData.risk_assessments.map((risk) => (
                        <div 
                          key={risk.guest_id}
                          className="p-4 border border-border/50 rounded-sm bg-card"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="font-serif text-lg">{risk.guest_name}</div>
                              <div className="text-xs text-muted-foreground mt-1">
                                Confidence: {(risk.confidence * 100).toFixed(0)}%
                              </div>
                            </div>
                            <Badge variant={getRiskColor(risk.risk_level)}>
                              {risk.risk_level} risk
                            </Badge>
                          </div>
                          
                          <div className="space-y-2 mb-3">
                            <div className="text-xs font-mono uppercase text-muted-foreground">Risk Factors:</div>
                            {risk.risk_factors.map((factor, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-sm">
                                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                                <span>{factor}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="p-3 bg-accent rounded-sm">
                            <div className="text-xs font-mono uppercase text-muted-foreground mb-1">
                              Recommended Intervention:
                            </div>
                            <div className="text-sm font-semibold">{risk.recommended_intervention}</div>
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
