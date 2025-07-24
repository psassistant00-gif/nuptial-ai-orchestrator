import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import PinkPriorityView from "@/components/dashboard/pink-priority-view";
import DailyDigestCard from "@/components/dashboard/daily-digest-card";
import { AdminCommandCenter } from "@/components/security/AdminCommandCenter";
import { AdminSubTabs } from "@/components/admin/AdminSubTabs";
import { ClientHeatmap } from "@/components/analytics/ClientHeatmap";
import { ClientPortal } from "@/components/client/ClientPortal";
import { SolAIDashboard } from "@/components/sol/SolAIDashboard";
import { Phase5Dashboard } from "@/components/phase5/Phase5Dashboard";
import { GoogleSheetsSync } from "@/components/integrations/GoogleSheetsSync";
import { PSPLSheetsSync } from "@/components/integrations/PSPLSheetsSync";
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
  Brain,
  FileSpreadsheet,
  LogOut,
  Star
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { hasPermission } from "@/lib/permissions";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();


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
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Smart Tasks
              </Button>
              <Button 
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Send Messages
              </Button>
              <Button
                onClick={() => {
                  logout();
                  setLocation('/login');
                }}
                variant="outline"
                size="sm"
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        <main className="p-8">
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-8">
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
              <TabsTrigger value="phase5" className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                Phase 5
              </TabsTrigger>
              <TabsTrigger value="integrations" className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4" />
                Google Sheets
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

              {/* Advanced Priority Views & Daily Digest */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <PinkPriorityView leads={leads || []} />
                <DailyDigestCard 
                  leads={leads || []} 
                  pnlEntries={pnlEntries || []}
                  userRole={user?.role || 'admin'} 
                />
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
                  <AdminCommandCenter />
                  <AdminSubTabs />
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
                      Client Activity Heatmap
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ClientHeatmap timeRange="24h" />
                  </CardContent>
                </Card>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Performance Metrics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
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
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Revenue Analytics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">₹{((analytics as any)?.confirmedRevenue || 0).toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Confirmed Revenue</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">₹{((analytics as any)?.pipelineValue || 0).toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Pipeline Value</div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Lead Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {['New', 'Call Booked', 'Proposal Sent', 'Follow-Up'].map(stage => {
                        const count = (leads as any)?.filter((l: any) => l.currentStage === stage).length || 0;
                        return (
                          <div key={stage} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span className="text-sm text-gray-700">{stage}</span>
                            <Badge variant="outline">{count}</Badge>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="client-portal">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Client Portal Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">Preview how clients see their wedding planning portal:</p>
                    {leads && (leads as any).length > 0 ? (
                      <ClientPortal 
                        leadId={(leads as any)[0].id} 
                        accessToken="demo-preview-token" 
                      />
                    ) : (
                      <div className="p-8 text-center bg-gray-50 rounded-lg">
                        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">No leads available</h3>
                        <p className="text-gray-500">Add some leads to preview the client portal</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="sol-ai">
              <SolAIDashboard />
            </TabsContent>

            <TabsContent value="phase5">
              <Phase5Dashboard />
            </TabsContent>

            <TabsContent value="integrations">
              <PSPLSheetsSync />
            </TabsContent>

            <TabsContent value="priority">
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <PinkPriorityView leads={leads || []} />
                  <DailyDigestCard 
                    leads={leads || []} 
                    pnlEntries={pnlEntries || []}
                    userRole={user?.role || 'admin'} 
                  />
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
