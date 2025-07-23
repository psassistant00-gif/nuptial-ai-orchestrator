import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, TrendingUp, AlertTriangle, Users, DollarSign, Target, MessageSquare, Share } from 'lucide-react';
import { generateDailySummary, formatWhatsAppSummary, formatTelegramSummary } from '@/utils/generateDailySummary';
import { ExportTools } from '@/components/reports/ExportTools';
import { ColdLeadAlert } from '@/components/notifications/ColdLeadAlert';
import type { Lead, PnlEntry } from '@shared/schema';

export default function DailySummaryPage() {
  const { data: leads = [] } = useQuery<Lead[]>({
    queryKey: ['/api/leads'],
  });

  const { data: pnlEntries = [] } = useQuery<PnlEntry[]>({
    queryKey: ['/api/pnl-entries'],
  });

  const summary = generateDailySummary(leads, pnlEntries);

  const handleShareWhatsApp = () => {
    const message = formatWhatsAppSummary(summary);
    navigator.clipboard.writeText(message);
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareTelegram = () => {
    const message = formatTelegramSummary(summary);
    navigator.clipboard.writeText(message);
    const telegramUrl = `https://t.me/share/url?text=${encodeURIComponent(message)}`;
    window.open(telegramUrl, '_blank');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Daily Business Summary</h1>
          <p className="text-gray-600 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {summary.date}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleShareWhatsApp} variant="outline" size="sm">
            <MessageSquare className="w-4 h-4 mr-2" />
            Share WhatsApp
          </Button>
          <Button onClick={handleShareTelegram} variant="outline" size="sm">
            <Share className="w-4 h-4 mr-2" />
            Share Telegram
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Active Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{summary.totalLeads}</div>
            <p className="text-xs text-gray-500 mt-1">Total pipeline</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Hot Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{summary.hotLeads.length}</div>
            <p className="text-xs text-gray-500 mt-1">High probability</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Cold Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{summary.coldLeads}</div>
            <p className="text-xs text-gray-500 mt-1">Need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Pipeline Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              ₹{Math.round(summary.pipelineValue / 100000)}L
            </div>
            <p className="text-xs text-gray-500 mt-1">Weighted forecast</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly P&L Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-green-600" />
            Monthly P&L Summary
          </CardTitle>
          <CardDescription>Financial performance for the current month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                ₹{Math.round(summary.monthlyPnL.revenue / 100000)}L
              </div>
              <div className="text-sm text-gray-600">Revenue</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                ₹{Math.round(summary.monthlyPnL.expenses / 100000)}L
              </div>
              <div className="text-sm text-gray-600">Expenses</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                ₹{Math.round(summary.monthlyPnL.profit / 100000)}L
              </div>
              <div className="text-sm text-gray-600">Net Profit</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hot Leads Section */}
      {summary.hotLeads.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Hot Leads Today ({summary.hotLeads.length})
            </CardTitle>
            <CardDescription>High-probability leads requiring immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {summary.hotLeads.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <div>
                    <h4 className="font-semibold text-green-800">{lead.clientName}</h4>
                    <p className="text-sm text-green-600">
                      {lead.eventType} • {lead.eventDate ? new Date(lead.eventDate).toLocaleDateString() : 'Date TBD'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-green-800">
                      ₹{Math.round((Number(lead.budgetEstimate) || 0) / 100000)}L
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      {Math.round((Number(lead.probability) || 0) * 100)}% win
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Priorities Section */}
      {summary.topPriorities.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-600" />
              Top Priorities Today
            </CardTitle>
            <CardDescription>Action items that need immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {summary.topPriorities.map((priority, index) => (
                <Alert key={index}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{priority}</AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cold Lead Alerts */}
      <div className="mb-6">
        <ColdLeadAlert leads={leads} />
      </div>

      {/* Export Tools */}
      <ExportTools leads={leads} pnlEntries={pnlEntries} type="summary" />
    </div>
  );
}