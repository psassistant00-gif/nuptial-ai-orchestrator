import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import PinkPriorityView from "@/components/dashboard/pink-priority-view";
import DailyDigestCard from "@/components/dashboard/daily-digest-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
  CheckSquare,
  Building2,
  Flame,
  Clock,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { featureFlags } from "@/lib/featureFlags";
import type { Lead, PnlEntry, PsplLead, PaymentSchedule, Task } from "@shared/schema";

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

type DashboardSummary = {
  activeWeddingsCount: number;
  activeLeadsCount: number;
  hotLeadsCount: number;
  pendingPaymentsTotal: number;
  overduePaymentsTotal: number;
  openTasksCount: number;
  recentLeads: PsplLead[];
  overduePayments: PaymentSchedule[];
  highPriorityTasks: Task[];
};

function TempChip({ temp }: { temp: string | null }) {
  if (temp === "hot") return <Badge variant="destructive" className="text-xs">Hot</Badge>;
  if (temp === "warm") return <Badge className="text-xs bg-amber-100 text-amber-800 border-amber-200">Warm</Badge>;
  return <Badge variant="outline" className="text-xs">Cold</Badge>;
}

function fmt(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}

export default function Dashboard() {
  const { user, session, isLoading: authLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const protectedQueriesEnabled = Boolean(session?.access_token);
  const isAdmin = user?.role === "admin";

  const { data: leads = [], isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
    enabled: protectedQueriesEnabled,
  });

  const { data: pnlEntries = [], isLoading: pnlLoading } = useQuery<PnlEntry[]>({
    queryKey: ["/api/pnl-entries"],
    enabled: protectedQueriesEnabled,
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<RevenueAnalytics>({
    queryKey: ["/api/analytics/revenue-forecast"],
    enabled: protectedQueriesEnabled,
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<any[]>({
    queryKey: ["/api/tasks"],
    enabled: protectedQueriesEnabled,
  });

  const { data: summary, isLoading: summaryLoading } = useQuery<DashboardSummary>({
    queryKey: ["/api/dashboard/summary"],
    enabled: protectedQueriesEnabled,
  });

  const isLoading = authLoading || !protectedQueriesEnabled || leadsLoading || pnlLoading || analyticsLoading || tasksLoading;

  if (isLoading) {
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
                PSPL Command Dashboard
              </h2>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.name || "Admin"} — {leads.length} pipeline leads
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Button className="bg-purple-600 text-white hover:bg-purple-700" onClick={() => setLocation("/tasks")}>
                <Wand2 className="w-4 h-4 mr-2" />
                Tasks
              </Button>
              <Button onClick={() => { logout(); setLocation("/login"); }} variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        <main className="p-8 space-y-6">
          <Tabs defaultValue="command" className="space-y-6">
            <TabsList className={`grid w-full ${featureFlags.labs ? "grid-cols-4" : "grid-cols-3"}`}>
              <TabsTrigger value="command">Command Centre</TabsTrigger>
              <TabsTrigger value="overview">Pipeline View</TabsTrigger>
              <TabsTrigger value="priority">Priority</TabsTrigger>
              {featureFlags.labs && <TabsTrigger value="integrations">Integrations</TabsTrigger>}
            </TabsList>

            {/* ── Command Centre ── */}
            <TabsContent value="command" className="space-y-6">
              {/* Stat row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {summaryLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}><CardContent className="pt-6"><Skeleton className="h-10 w-3/4 mb-2" /><Skeleton className="h-4 w-1/2" /></CardContent></Card>
                  ))
                ) : (
                  <>
                    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/weddings/1/workspace")}>
                      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><Building2 className="w-4 h-4" />Active Weddings</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-bold">{summary?.activeWeddingsCount ?? 0}</div></CardContent>
                    </Card>
                    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/leads")}>
                      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><Users className="w-4 h-4" />Active Leads</CardTitle></CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">{summary?.activeLeadsCount ?? 0}</div>
                        <p className="text-sm text-orange-600">{summary?.hotLeadsCount ?? 0} hot <Flame className="inline w-3 h-3" /></p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><IndianRupee className="w-4 h-4" />Pending Payments</CardTitle></CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">{fmt(summary?.pendingPaymentsTotal ?? 0)}</div>
                        {(summary?.overduePaymentsTotal ?? 0) > 0 && (
                          <p className="text-sm text-red-600">{fmt(summary?.overduePaymentsTotal ?? 0)} overdue</p>
                        )}
                      </CardContent>
                    </Card>
                    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setLocation("/tasks")}>
                      <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><CheckSquare className="w-4 h-4" />Open Tasks</CardTitle></CardHeader>
                      <CardContent><div className="text-3xl font-bold">{summary?.openTasksCount ?? 0}</div></CardContent>
                    </Card>
                  </>
                )}
              </div>

              {/* Hot Leads + Payment Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><Flame className="w-4 h-4 text-orange-500" />Hot Leads</CardTitle></CardHeader>
                  <CardContent>
                    {(summary?.recentLeads ?? []).filter(l => l.leadTemperature === "hot").length === 0 ? (
                      <p className="text-sm text-gray-500">No hot leads yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {(summary?.recentLeads ?? []).filter(l => l.leadTemperature === "hot").map(lead => (
                          <div key={lead.id} className="flex justify-between items-center p-2 bg-red-50 rounded">
                            <div>
                              <div className="font-medium text-sm">{lead.brideName} & {lead.groomName}</div>
                              <div className="text-xs text-gray-500">{lead.weddingDestination ?? lead.weddingCity ?? "—"}</div>
                            </div>
                            <div className="text-right">
                              <TempChip temp={lead.leadTemperature} />
                              {lead.budgetMax && <div className="text-xs text-gray-600 mt-0.5">{fmt(lead.budgetMax)}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-red-500" />Payment Alerts</CardTitle></CardHeader>
                  <CardContent>
                    {(summary?.overduePayments ?? []).length === 0 ? (
                      <p className="text-sm text-gray-500 text-green-600">All payments on track.</p>
                    ) : (
                      <div className="space-y-2">
                        {(summary?.overduePayments ?? []).map(p => (
                          <div key={p.id} className="flex justify-between items-center p-2 bg-red-50 rounded border border-red-100">
                            <div>
                              <div className="font-medium text-sm">{p.description ?? p.type}</div>
                              <div className="text-xs text-red-600">Due: {p.dueDate ?? "—"}</div>
                            </div>
                            <div className="font-semibold text-red-700 text-sm">{fmt(p.amount - (p.paidAmount ?? 0))}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* High Priority Tasks */}
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="w-4 h-4" />High Priority Tasks</CardTitle></CardHeader>
                <CardContent>
                  {(summary?.highPriorityTasks ?? []).length === 0 ? (
                    <p className="text-sm text-gray-500">No high-priority tasks.</p>
                  ) : (
                    <div className="space-y-2">
                      {(summary?.highPriorityTasks ?? []).map(t => (
                        <div key={t.id} className="flex justify-between items-center p-2 bg-orange-50 rounded">
                          <div>
                            <div className="font-medium text-sm">{t.title}</div>
                            {t.dueDate && <div className="text-xs text-gray-500">Due: {t.dueDate}</div>}
                          </div>
                          <Badge variant="destructive" className="text-xs">High</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── Pipeline View ── */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card role="button" tabIndex={0} onClick={() => setLocation("/leads")} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><Users className="w-4 h-4" />Total Leads</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold">{leads.length}</div><p className="text-sm text-green-600 mt-1">Active pipeline</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><IndianRupee className="w-4 h-4" />Pipeline Value</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold">₹{(analytics?.pipelineValue || 0).toLocaleString()}</div><p className="text-sm text-blue-600 mt-1">Total quoted</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><TrendingUp className="w-4 h-4" />Confirmed Revenue</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold">₹{(analytics?.confirmedRevenue || 0).toLocaleString()}</div><p className="text-sm text-green-600 mt-1">Won deals</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2"><Target className="w-4 h-4" />Conversion</CardTitle></CardHeader>
                  <CardContent><div className="text-3xl font-bold">{(analytics?.conversionRate || 0).toFixed(1)}%</div><p className="text-sm text-orange-600 mt-1">Lead to client</p></CardContent>
                </Card>
              </div>

              {isAdmin && (
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    { label: "Total Expected Profit", value: `₹${Number(analytics?.totalExpectedProfit || 0).toLocaleString()}`, color: "text-emerald-700" },
                    { label: "Weighted Profit", value: `₹${Number(analytics?.weightedExpectedProfit || 0).toLocaleString()}`, color: "text-emerald-700" },
                    { label: "High-Profit Leads", value: String(analytics?.highProfitLeadCount || 0), color: "text-gray-900" },
                    { label: "Low-Margin Warnings", value: String(analytics?.lowMarginLeadCount || 0), color: "text-orange-700" },
                    { label: "Missing Profit Data", value: String(analytics?.missingProfitLeadCount || 0), color: "text-red-700" },
                  ].map(({ label, value, color }) => (
                    <Card key={label}>
                      <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-gray-500">{label}</CardTitle></CardHeader>
                      <CardContent><div className={`text-xl font-bold ${color}`}>{value}</div></CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <PinkPriorityView leads={leads} tasks={tasks} />
                <DailyDigestCard leads={leads} pnlEntries={pnlEntries} tasks={tasks} userRole={user?.role || "admin"} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" />Quick Actions</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <Button onClick={() => setLocation("/leads")} className="w-full justify-start bg-blue-50 text-blue-900 hover:bg-blue-100 border border-blue-200" variant="outline">
                      <Target className="w-4 h-4 mr-2" />Manage Leads ({leads.length})
                    </Button>
                    <Button onClick={() => setLocation("/analytics")} className="w-full justify-start bg-green-50 text-green-900 hover:bg-green-100 border border-green-200" variant="outline">
                      <TrendingUp className="w-4 h-4 mr-2" />Analytics
                    </Button>
                    {isAdmin && (
                      <Button onClick={() => setLocation("/founder")} className="w-full justify-start bg-purple-50 text-purple-900 hover:bg-purple-100 border border-purple-200" variant="outline">
                        <Brain className="w-4 h-4 mr-2" />Founder Dashboard
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="w-5 h-5" />Recent Leads</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {leads.slice(0, 3).map((lead) => (
                      <div key={lead.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div><div className="font-medium text-gray-900">{lead.clientName}</div><div className="text-sm text-gray-600">{lead.currentStage}</div></div>
                        <div className="text-right"><div className="text-sm font-medium">₹{Number(lead.budgetEstimate || 0).toLocaleString()}</div><Badge variant="outline">{lead.probability}%</Badge></div>
                      </div>
                    ))}
                    {leads.length === 0 && <p className="text-sm text-gray-500">No leads yet.</p>}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="flex items-center gap-2"><IndianRupee className="w-5 h-5" />Recent P&L</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    {pnlEntries.slice(0, 3).map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div><div className="font-medium text-sm">{entry.eventName}</div><div className="text-xs text-gray-600">Margin: {Number(entry.profitMargin || 0).toFixed(1)}%</div></div>
                        <div className="text-sm font-medium text-green-600">₹{Number(entry.netProfit || 0).toLocaleString()}</div>
                      </div>
                    ))}
                    {pnlEntries.length === 0 && <p className="text-sm text-gray-500">No P&L entries yet.</p>}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="priority">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <PinkPriorityView leads={leads || []} tasks={tasks || []} />
                <DailyDigestCard leads={leads || []} pnlEntries={pnlEntries || []} tasks={tasks || []} userRole={user?.role || "admin"} />
              </div>
            </TabsContent>

            {featureFlags.labs && (
              <TabsContent value="integrations">
                <Suspense fallback={<Card><CardContent className="p-6">Loading...</CardContent></Card>}>
                  <PSPLSheetsSync />
                </Suspense>
              </TabsContent>
            )}
          </Tabs>
        </main>
      </div>
    </div>
  );
}
