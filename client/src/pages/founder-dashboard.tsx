import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IndianRupee, AlertTriangle, TrendingUp, Users } from "lucide-react";
import type { Wedding } from "@shared/schema";

type FounderDashboardData = {
  revenueThisMonth: number;
  pendingPaymentsTotal: number;
  clientRisks: Wedding[];
  deadLeads: any[];
  highValueOpportunities: any[];
};

export default function FounderDashboard() {
  const { data, isLoading } = useQuery<FounderDashboardData>({
    queryKey: ["/api/dashboard/founder"],
  });

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300" />
        </div>
      </div>
    );
  }

  const d = data ?? { revenueThisMonth: 0, pendingPaymentsTotal: 0, clientRisks: [], deadLeads: [], highValueOpportunities: [] };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <header className="bg-white border-b px-8 py-4">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Founder / COO Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Financial overview and strategic risks</p>
        </header>
        <main className="p-8 space-y-8">
          {/* KPI Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4" /> Revenue This Month
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-700">&#8377;{d.revenueThisMonth.toLocaleString()}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Pending Payments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-700">&#8377;{d.pendingPaymentsTotal.toLocaleString()}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" /> Client Risks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-700">{d.clientRisks.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> High Value Opps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-700">{d.highValueOpportunities.length}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Client Risks */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <AlertTriangle className="w-5 h-5" /> Client Risks
                </CardTitle>
              </CardHeader>
              <CardContent>
                {d.clientRisks.length === 0 ? (
                  <p className="text-sm text-gray-500">No at-risk clients currently.</p>
                ) : (
                  <div className="space-y-3">
                    {d.clientRisks.map((w) => (
                      <div key={w.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                        <div className="font-medium text-gray-900">{w.brideName} &amp; {w.groomName}</div>
                        <div className="text-sm text-red-700 mt-1">{w.riskNotes}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* High Value Opportunities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <TrendingUp className="w-5 h-5" /> High-Value Opportunities
                </CardTitle>
              </CardHeader>
              <CardContent>
                {d.highValueOpportunities.length === 0 ? (
                  <p className="text-sm text-gray-500">No high-value leads yet.</p>
                ) : (
                  <div className="space-y-3">
                    {d.highValueOpportunities.map((lead: any) => (
                      <div key={lead.id} className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div>
                          <div className="font-medium">{lead.brideName} &amp; {lead.groomName}</div>
                          <div className="text-sm text-gray-600">{lead.weddingDestination || lead.weddingCity || "Destination TBD"}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-blue-900">&#8377;{(lead.budgetMax || 0).toLocaleString()}</div>
                          <Badge variant="outline" className="text-xs">{lead.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Dead Leads */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-600">
                  <Users className="w-5 h-5" /> Dead Leads
                </CardTitle>
              </CardHeader>
              <CardContent>
                {d.deadLeads.length === 0 ? (
                  <p className="text-sm text-gray-500">No lost leads.</p>
                ) : (
                  <div className="space-y-2">
                    {d.deadLeads.slice(0, 10).map((lead: any) => (
                      <div key={lead.id} className="flex justify-between items-center p-2 bg-gray-50 rounded border">
                        <span className="text-sm text-gray-700">{lead.brideName} &amp; {lead.groomName}</span>
                        <span className="text-xs text-gray-500">&#8377;{((lead.budgetMin || 0) + (lead.budgetMax || 0)) / 2 > 0 ? (((lead.budgetMin || 0) + (lead.budgetMax || 0)) / 2).toLocaleString() : "N/A"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* This Week's Priorities */}
            <Card>
              <CardHeader>
                <CardTitle>This Week&apos;s Priorities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="p-2 bg-amber-50 rounded border border-amber-200">
                    {d.pendingPaymentsTotal > 0 ? `Follow up on ₹${d.pendingPaymentsTotal.toLocaleString()} pending payments` : "All payments are up to date"}
                  </div>
                  <div className="p-2 bg-blue-50 rounded border border-blue-200">
                    {d.highValueOpportunities.length > 0 ? `Convert ${d.highValueOpportunities.length} high-value opportunities` : "No high-value leads to convert"}
                  </div>
                  <div className="p-2 bg-red-50 rounded border border-red-200">
                    {d.clientRisks.length > 0 ? `Address ${d.clientRisks.length} client risk(s)` : "No client risks outstanding"}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
