import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Download, MessageCircle, Wand2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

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
                Welcome back, {user?.name} - {leads?.length || 0} active leads, ₹{((analytics as any)?.pipelineValue || 0).toLocaleString()} pipeline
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
          {/* CRM Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-blush-200 p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Total Leads</h3>
              <div className="text-3xl font-bold text-gray-900">{leads?.length || 0}</div>
              <p className="text-sm text-green-600 mt-1">Active pipeline</p>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-blush-200 p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Pipeline Value</h3>
              <div className="text-3xl font-bold text-gray-900">₹{((analytics as any)?.pipelineValue || 0).toLocaleString()}</div>
              <p className="text-sm text-blue-600 mt-1">Weighted forecast</p>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-blush-200 p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Confirmed Revenue</h3>
              <div className="text-3xl font-bold text-gray-900">₹{((analytics as any)?.confirmedRevenue || 0).toLocaleString()}</div>
              <p className="text-sm text-green-600 mt-1">Won deals</p>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-blush-200 p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Conversion Rate</h3>
              <div className="text-3xl font-bold text-gray-900">{((analytics as any)?.conversionRate || 0).toFixed(1)}%</div>
              <p className="text-sm text-orange-600 mt-1">Lead to client</p>
            </div>
          </div>

          {/* Quick Actions Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-blush-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => window.location.href = '/leads'}
                  className="w-full text-left p-3 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200"
                >
                  <div className="font-medium text-blue-900">Manage Leads Pipeline</div>
                  <div className="text-sm text-blue-600">{leads?.length || 0} active leads</div>
                </button>
                <button 
                  onClick={() => window.location.href = '/analytics'}
                  className="w-full text-left p-3 rounded-lg bg-green-50 hover:bg-green-100 border border-green-200"
                >
                  <div className="font-medium text-green-900">View Analytics</div>
                  <div className="text-sm text-green-600">P&L and business insights</div>
                </button>
                <button 
                  onClick={() => window.location.href = '/sol'}
                  className="w-full text-left p-3 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200"
                >
                  <div className="font-medium text-purple-900">Sol AI Assistant</div>
                  <div className="text-sm text-purple-600">Strategic Oracle guidance</div>
                </button>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-blush-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Leads</h3>
              <div className="space-y-3">
                {(leads as any)?.slice(0, 3).map((lead: any) => (
                  <div key={lead.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">{lead.clientName}</div>
                      <div className="text-sm text-gray-600">{lead.currentStage}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">₹{(lead.budgetEstimate || 0).toLocaleString()}</div>
                      <div className="text-xs text-gray-500">{lead.probability}% prob</div>
                    </div>
                  </div>
                )) || []}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-blush-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent P&L</h3>
              <div className="space-y-3">
                {(pnlEntries as any)?.slice(0, 3).map((entry: any) => (
                  <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{entry.eventName}</div>
                      <div className="text-xs text-gray-600">Margin: {(entry.profitMargin * 100).toFixed(1)}%</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-green-600">₹{(entry.netProfit || 0).toLocaleString()}</div>
                      <div className="text-xs text-gray-500">profit</div>
                    </div>
                  </div>
                )) || []}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* CRM doesn't need these modals - leads management is handled on dedicated pages */}
    </div>
  );
}
