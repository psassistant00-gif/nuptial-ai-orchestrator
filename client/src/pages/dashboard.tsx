import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import PinkPriorityView from "@/components/dashboard/pink-priority-view";
import DailyDigestCard from "@/components/dashboard/daily-digest-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Download, 
  MessageCircle, 
  Wand2, 
  TrendingUp, 
  Users, 
  IndianRupee,
  AlertTriangle,
  Activity,
  Target,
  Brain,
  FileSpreadsheet,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { featureFlags } from "@/lib/featureFlags";
import type { Lead, PnlEntry } from "@shared/schema";

const PSPLSheetsSync = lazy(() =>
  import("@/components/integrations/PSPLSheetsSync").then((mod) => ({ default: mod.PSPLSheetsSync }))
);

type RevenueAnalytics = {
  pipelineValue: number;
  confirmedRevenue: number;
  lostRevenue: number;
  totalLeads: number;
  activeLeads: number;
  conversionRate: number;
  stageDistribution: Record<string, number>;
  totalExpectedProfit?: number;
  weightedExpectedProfit?: number;
  highProfitLeadCount?: number;
  lowMarginLeadCount?: number;
  missingProfitLeadCount?: number;
};

export default function Dashboard() {
  const { user, session, isLoading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const protectedQueriesEnabled = Boolean(session?.access_token);
  const isAdmin = user?.role === 'admin';


  // Get leads data for the CRM dashboard
  const { data: leads = [], isLoading: leadsLoading, error: leadsError } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
    enabled: protectedQueriesEnabled,
  });

  const { data: pnlEntries = [], isLoading: pnlLoading, error: pnlError } = useQuery<PnlEntry[]>({
    queryKey: ["/api/pnl-entries"],
    enabled: protectedQueriesEnabled,
  });

  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useQuery<RevenueAnalytics>({
    queryKey: ["/api/analytics/revenue-forecast"],
    enabled: protectedQueriesEnabled,
  });

  const { data: tasks = [], isLoading: tasksLoading, error: tasksError } = useQuery<any[]>({
    queryKey: ["/api/tasks"],
    enabled: protectedQueriesEnabled,
  });

  if (authLoading || !protectedQueriesEnabled || leadsLoading || pnlLoading || analyticsLoading || tasksLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const dashboardErrors = [leadsError, pnlError, analyticsError, tasksError].filter(Boolean);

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
                Welcome back, {user?.name || 'Admin'} - {leads.length} active leads, ₹{(analytics?.pipelineValue || 0).toLocaleString()} pipeline
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                className="bg-gold-100 border-gold-200 text-gray-700 hover:bg-gold-200"
                disabled
              >
                <Download className="w-4 h-4 mr-2" />
                Export Later
              </Button>
              <Button 
                className="bg-purple-600 text-white hover:bg-purple-700"
                onClick={() => setLocation('/tasks')}
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Smart Tasks
              </Button>
              <Button 
                className="bg-blue-600 text-white hover:bg-blue-700"
                disabled
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Messages Later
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
          {dashboardErrors.length > 0 && (
            <div className="mb-6 rounded border border-red-200 bg-red-50 p-4 text-red-800">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5" />
                <div>
                  <p className="font-medium">Some operational data could not be loaded.</p>
                  <p className="mt-1 text-sm">
                    Check database/API configuration before using this dashboard for live operations.
                  </p>
                </div>
              </div>
            </div>
          )}

          {leads.length === 0 && (
            <div className="mb-6 rounded border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <p className="font-medium">No live leads found.</p>
              <p className="mt-1 text-sm">Add real leads or connect the production database before daily PSPL use.</p>
            </div>
          )}

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className={`grid w-full ${featureFlags.labs ? "grid-cols-4" : "grid-cols-3"}`}>
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="priority" className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                Priority
              </TabsTrigger>
              {featureFlags.labs && (
                <TabsTrigger value="integrations" className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4" />
                  Integrations
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* CRM Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card
                  role="button"
                  tabIndex={0}
                  onClick={() => setLocation('/leads')}
                  onKeyDown={(event) => event.key === 'Enter' && setLocation('/leads')}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Total Leads
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">{leads.length}</div>
                    <p className="text-sm text-green-600 mt-1">Active pipeline</p>
                  </CardContent>
                </Card>
                
                <Card
                  role="button"
                  tabIndex={0}
                  onClick={() => setLocation('/leads')}
                  onKeyDown={(event) => event.key === 'Enter' && setLocation('/leads')}
                  className="cursor-pointer transition-shadow hover:shadow-md"
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <IndianRupee className="w-4 h-4" />
                      Pipeline Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">₹{(analytics?.pipelineValue || 0).toLocaleString()}</div>
                    <p className="text-sm text-blue-600 mt-1">Total quoted pipeline</p>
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
                    <div className="text-3xl font-bold text-gray-900">₹{(analytics?.confirmedRevenue || 0).toLocaleString()}</div>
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
                    <div className="text-3xl font-bold text-gray-900">{(analytics?.conversionRate || 0).toFixed(1)}%</div>
                    <p className="text-sm text-orange-600 mt-1">Lead to client</p>
                  </CardContent>
                </Card>
              </div>

              {isAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-500">Total Expected Profit</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-emerald-700">₹{Number(analytics?.totalExpectedProfit || 0).toLocaleString()}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-500">Weighted Expected Profit</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-emerald-700">₹{Number(analytics?.weightedExpectedProfit || 0).toLocaleString()}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-500">High-Profit Leads</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-gray-900">{analytics?.highProfitLeadCount || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-500">Low-Margin Warnings</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-orange-700">{analytics?.lowMarginLeadCount || 0}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-gray-500">Missing Profit Data</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-red-700">{analytics?.missingProfitLeadCount || 0}</div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Advanced Priority Views & Daily Digest */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <PinkPriorityView leads={leads} tasks={tasks} />
                <DailyDigestCard 
                  leads={leads} 
                  pnlEntries={pnlEntries}
                  tasks={tasks}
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
                      Manage Leads Pipeline ({leads.length})
                    </Button>
                    <Button 
                      onClick={() => window.location.href = '/analytics'}
                      className="w-full justify-start bg-green-50 text-green-900 hover:bg-green-100 border border-green-200"
                      variant="outline"
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      View Operational Analytics
                    </Button>
                    {featureFlags.labs && (
                      <Button 
                        onClick={() => window.location.href = '/sol'}
                        className="w-full justify-start bg-purple-50 text-purple-900 hover:bg-purple-100 border border-purple-200"
                        variant="outline"
                      >
                        <Brain className="w-4 h-4 mr-2" />
                        Sol AI Assistant
                      </Button>
                    )}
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
                    {leads.slice(0, 3).map((lead) => (
                      <div key={lead.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{lead.clientName}</div>
                          <div className="text-sm text-gray-600">{lead.currentStage}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">₹{Number(lead.budgetEstimate || 0).toLocaleString()}</div>
                          <Badge variant="outline">{lead.probability}%</Badge>
                        </div>
                      </div>
                    ))}
                    {leads.length === 0 && <p className="text-sm text-gray-500">No leads yet.</p>}
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <IndianRupee className="w-5 h-5" />
                      Recent P&L
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {pnlEntries.slice(0, 3).map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{entry.eventName}</div>
                          <div className="text-xs text-gray-600">Margin: {Number(entry.profitMargin || 0).toFixed(1)}%</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-green-600">₹{Number(entry.netProfit || 0).toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                    {pnlEntries.length === 0 && <p className="text-sm text-gray-500">No P&L entries yet.</p>}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {featureFlags.labs && (
              <TabsContent value="integrations">
                <Suspense fallback={<Card><CardContent className="p-6">Loading labs integration...</CardContent></Card>}>
                  <PSPLSheetsSync />
                </Suspense>
              </TabsContent>
            )}

            <TabsContent value="priority">
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <PinkPriorityView leads={leads || []} tasks={tasks || []} />
                  <DailyDigestCard 
                    leads={leads || []} 
                    pnlEntries={pnlEntries || []}
                    tasks={tasks || []}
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
