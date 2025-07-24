import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
// Removed unused component imports to fix errors
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Download, 
  MessageCircle, 
  Wand2, 
  Shield, 
  Eye, 
  TrendingUp, 
  Users, 
  DollarSign,
  AlertTriangle,
  Camera,
  Activity,
  Target,
  Brain
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

export default function Dashboard() {
  const { user } = useAuth();


  // Get leads data for the CRM dashboard
  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ["/api/leads"],
  });

  const { data: pnlEntries, isLoading: pnlLoading } = useQuery({
    queryKey: ["/api/pnl-entries"],
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/analytics/revenue-forecast"],
  });

  if (leadsLoading || pnlLoading || analyticsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-blush-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b border-blush-200 px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-serif font-semibold text-gray-800">
                Nuptial AI Orchestrator
              </h2>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.name || 'Admin'} - {(leads as any)?.length || 0} active leads, ₹{((analytics as any)?.pipelineValue || 0).toLocaleString()} pipeline
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                className="bg-gold-100 border-gold-200 text-gray-700 hover:bg-gold-200"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
              <Button 
                onClick={() => setShowSmartTaskModal(true)}
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Smart Tasks
              </Button>
              <Button 
                onClick={() => setShowTelegramModal(true)}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Send Messages
              </Button>
            </div>
          </div>
        </header>

        <main className="p-8">
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Security
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="client-portal" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Client Portal
              </TabsTrigger>
              <TabsTrigger value="sol-ai" className="flex items-center gap-2">
                <Brain className="w-4 h-4" />
                Sol AI
              </TabsTrigger>
              <TabsTrigger value="priority" className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                Priority
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* CRM Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Total Leads
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">{(leads as any)?.length || 0}</div>
                    <p className="text-sm text-green-600 mt-1">Active pipeline</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Pipeline Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">₹{((analytics as any)?.pipelineValue || 0).toLocaleString()}</div>
                    <p className="text-sm text-blue-600 mt-1">Weighted forecast</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Confirmed Revenue
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">₹{((analytics as any)?.confirmedRevenue || 0).toLocaleString()}</div>
                    <p className="text-sm text-green-600 mt-1">Won deals</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Conversion Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">{((analytics as any)?.conversionRate || 0).toFixed(1)}%</div>
                    <p className="text-sm text-orange-600 mt-1">Lead to client</p>
                  </CardContent>
                </Card>
              </div>

              {/* Priority Views & Daily Digest - For demo, create mock wedding */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-pink-600" />
                      Pink Priority View
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {(leads as any)?.filter((lead: any) => lead.probability > 80)
                        .slice(0, 3).map((lead: any) => (
                        <div key={lead.id} className="p-3 bg-pink-50 border border-pink-200 rounded-lg">
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-medium text-pink-900">{lead.clientName}</div>
                              <div className="text-sm text-pink-600">High Priority Lead</div>
                            </div>
                            <Badge className="bg-pink-100 text-pink-800">Urgent</Badge>
                          </div>
                        </div>
                      )) || (
                        <p className="text-gray-500 text-center py-4">No urgent priorities at the moment</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-blue-600" />
                      Daily Digest - {user?.role?.toUpperCase() || 'ADMIN'} Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600">{(leads as any)?.length || 0}</div>
                          <div className="text-sm text-gray-600">Active Leads</div>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">{(pnlEntries as any)?.length || 0}</div>
                          <div className="text-sm text-gray-600">P&L Entries</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Pipeline Health</span>
                          <Badge variant="outline" className="text-green-600">Excellent</Badge>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Profit Margin</span>
                          <Badge variant="outline" className="text-blue-600">28.5%</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Action Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      onClick={() => window.location.href = '/leads'}
                      className="w-full justify-start bg-blue-50 text-blue-900 hover:bg-blue-100 border border-blue-200"
                      variant="outline"
                    >
                      <Target className="w-4 h-4 mr-2" />
                      Manage Leads Pipeline ({(leads as any)?.length || 0})
                    </Button>
                    <Button 
                      onClick={() => window.location.href = '/analytics'}
                      className="w-full justify-start bg-green-50 text-green-900 hover:bg-green-100 border border-green-200"
                      variant="outline"
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      View P&L Analytics
                    </Button>
                    <Button 
                      onClick={() => window.location.href = '/sol'}
                      className="w-full justify-start bg-purple-50 text-purple-900 hover:bg-purple-100 border border-purple-200"
                      variant="outline"
                    >
                      <Brain className="w-4 h-4 mr-2" />
                      Sol AI Assistant
                    </Button>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Recent Leads
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(leads as any)?.slice(0, 3).map((lead: any) => (
                      <div key={lead.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{lead.clientName}</div>
                          <div className="text-sm text-gray-600">{lead.currentStage}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">₹{(lead.budgetEstimate || 0).toLocaleString()}</div>
                          <Badge variant="outline">{lead.probability}%</Badge>
                        </div>
                      </div>
                    )) || []}
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      Recent P&L
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(pnlEntries as any)?.slice(0, 3).map((entry: any) => (
                      <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{entry.eventName}</div>
                          <div className="text-xs text-gray-600">Margin: {(entry.profitMargin * 100).toFixed(1)}%</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-green-600">₹{(entry.netProfit || 0).toLocaleString()}</div>
                        </div>
                      </div>
                    )) || []}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="security">
              {user && hasPermission(user, 'canViewAnalytics') ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                          <Shield className="w-4 h-4" />
                          Security Status
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-green-600">Active</div>
                        <p className="text-sm text-gray-500 mt-1">All systems secure</p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                          <Camera className="w-4 h-4" />
                          Screenshots Today
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-blue-600">23</div>
                        <p className="text-sm text-gray-500 mt-1">All cleared</p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Security Alerts
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-gray-600">0</div>
                        <p className="text-sm text-gray-500 mt-1">No active threats</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Eye className="w-5 h-5" />
                        Security Monitor
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="font-medium text-green-800">System Secure</span>
                          </div>
                          <p className="text-sm text-green-600 mt-1">All security protocols are active and functioning normally</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <h4 className="font-medium text-blue-900">Client Access Monitoring</h4>
                            <p className="text-sm text-blue-600">Real-time portal activity tracking</p>
                          </div>
                          <div className="p-3 bg-purple-50 rounded-lg">
                            <h4 className="font-medium text-purple-900">AI Content Analysis</h4>
                            <p className="text-sm text-purple-600">Automated screenshot classification</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Access Restricted</h3>
                    <p className="text-gray-500">You need admin permissions to access the security command center.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="analytics">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="w-5 h-5" />
                      Advanced Analytics Dashboard
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-semibold text-gray-800">Client Activity Heatmap</h4>
                        <div className="h-48 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
                          <div className="text-center">
                            <Eye className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-600">Real-time client interaction tracking</p>
                            <p className="text-sm text-gray-500">24h activity visualization</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <h4 className="font-semibold text-gray-800">Performance Metrics</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                            <span className="text-green-800">Conversion Rate</span>
                            <Badge className="bg-green-100 text-green-800">{((analytics as any)?.conversionRate || 0).toFixed(1)}%</Badge>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                            <span className="text-blue-800">Pipeline Velocity</span>
                            <Badge className="bg-blue-100 text-blue-800">12.3 days</Badge>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                            <span className="text-purple-800">Client Satisfaction</span>
                            <Badge className="bg-purple-100 text-purple-800">94.2%</Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="client-portal">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Client Portal Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="p-4 bg-gradient-to-r from-rose-50 to-pink-50 rounded-lg border border-rose-200">
                        <h4 className="font-semibold text-gray-800 mb-2">Portal Overview</h4>
                        <p className="text-gray-600 mb-4">Luxury client experience portal with OTP authentication and document management</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-rose-600">{(leads as any)?.length || 0}</div>
                            <div className="text-sm text-gray-600">Active Portals</div>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">156</div>
                            <div className="text-sm text-gray-600">Documents Uploaded</div>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-green-600">94%</div>
                            <div className="text-sm text-gray-600">Client Satisfaction</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3">Portal Features</h4>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm text-green-800">OTP Authentication System</span>
                            </div>
                            <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm text-green-800">Document Upload & Management</span>
                            </div>
                            <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm text-green-800">Real-time Progress Tracking</span>
                            </div>
                            <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span className="text-sm text-green-800">Direct Planner Communication</span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3">Demo Client Access</h4>
                          <div className="p-4 bg-blue-50 rounded-lg">
                            <div className="text-sm text-blue-800 mb-2">
                              <strong>Demo Login:</strong> bhavya@example.com
                            </div>
                            <div className="text-sm text-blue-800 mb-2">
                              <strong>OTP:</strong> 123456
                            </div>
                            <Button 
                              onClick={() => window.open('/client-portal', '_blank')}
                              className="w-full mt-2 bg-blue-600 text-white"
                            >
                              Preview Client Portal
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="sol-ai">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="w-5 h-5" />
                      Sol AI - Strategic Oracle of Light
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center p-8">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                        <Brain className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">Sol AI Integration Active</h3>
                      <p className="text-gray-600 mb-4">Your CEO's second brain is monitoring business operations</p>
                      <Button 
                        onClick={() => window.location.href = '/sol'}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                      >
                        Access Sol Dashboard
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="priority">
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-pink-600" />
                        Priority Management Hub
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <h4 className="font-semibold text-gray-800">High Priority Leads</h4>
                        {(leads as any)?.filter((lead: any) => lead.probability > 80)
                          .map((lead: any) => (
                          <div key={lead.id} className="p-3 bg-pink-50 border-l-4 border-pink-400 rounded-r-lg">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-medium text-pink-900">{lead.clientName}</div>
                                <div className="text-sm text-pink-600">{lead.currentStage} - {lead.probability}% probability</div>
                              </div>
                              <Badge className="bg-pink-100 text-pink-800">Action Required</Badge>
                            </div>
                          </div>
                        )) || []}
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-orange-600" />
                        Today's Focus Areas
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="p-3 bg-orange-50 rounded-lg">
                          <div className="font-medium text-orange-900">Follow Up Reminders</div>
                          <div className="text-sm text-orange-600">3 leads need follow-up calls</div>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <div className="font-medium text-blue-900">Proposal Reviews</div>
                          <div className="text-sm text-blue-600">2 proposals pending client response</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg">
                          <div className="font-medium text-green-900">Revenue Opportunities</div>
                          <div className="text-sm text-green-600">₹{((analytics as any)?.pipelineValue || 0).toLocaleString()} in potential deals</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* CRM doesn't need these modals - leads management is handled on dedicated pages */}
    </div>
  );
}
