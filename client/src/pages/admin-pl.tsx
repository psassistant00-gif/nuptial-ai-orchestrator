import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, Users, Calendar, Target, Percent, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useState } from "react";
import type { PnlEntry } from "@shared/schema";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { PnLChart } from "@/components/reports/PnLChart";
import { ExportTools } from "@/components/reports/ExportTools";
import { SecureScreenOverlay } from "@/components/security/WatermarkLayer";
import { useSecurityMonitoring } from "@/hooks/useSecurityMonitoring";

// P&L Dashboard Component
function AdminPnLDashboard({ pnlData }: { pnlData: PnlEntry[] }) {
  const totalRevenue = pnlData.reduce((sum, e) => sum + (Number(e.revenue) || 0), 0);
  const totalExpenses = pnlData.reduce((sum, e) => sum + (Number(e.expenses) || 0), 0);
  const netProfit = totalRevenue - totalExpenses;
  const margin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(2) : '0.00';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6">
      <PnLCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString()}`} />
      <PnLCard title="Total Expenses" value={`₹${totalExpenses.toLocaleString()}`} />
      <PnLCard title="Net Profit" value={`₹${netProfit.toLocaleString()}`} />
      <PnLCard title="Profit Margin" value={`${margin}%`} />
    </div>
  );
}

function PnLCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white shadow-lg rounded-lg p-4 text-center border">
      <h4 className="text-sm text-gray-500 mb-1">{title}</h4>
      <div className="text-xl font-bold text-pink-600">{value}</div>
    </div>
  );
}

interface RevenueData {
  pipelineValue: number;
  confirmedRevenue: number;
  lostRevenue: number;
  totalLeads: number;
  activeLeads: number;
  conversionRate: number;
  stageDistribution: Record<string, number>;
}

interface PLData {
  revenue: number;
  expenses: number;
  netProfit: number;
  profitMargin: number;
  timeframe: string;
  eventCount: number;
}

const COLORS = ['#f43f5e', '#ec4899', '#8b5cf6', '#3b82f6', '#06b6d4'];

export default function AdminPLPage() {
  // Enable security monitoring for sensitive financial data
  useSecurityMonitoring({
    enableScreenshotDetection: true,
    enableWatermark: true,
    sensitiveScreen: true,
    enableAccessTracking: true
  });
  const [timeframe, setTimeframe] = useState("month");

  return (
    <PermissionGate permission="canViewPnL" showError>
      <AdminPLPageContent timeframe={timeframe} setTimeframe={setTimeframe} />
    </PermissionGate>
  );
}

function AdminPLPageContent({ timeframe, setTimeframe }: { timeframe: string; setTimeframe: (value: string) => void }) {
  const { data: revenueData, isLoading: revenueLoading } = useQuery<RevenueData>({
    queryKey: ["/api/analytics/revenue-forecast"],
  });

  const { data: plData, isLoading: plLoading } = useQuery<PLData>({
    queryKey: ["/api/analytics/profit-loss", timeframe],
    queryFn: () => fetch(`/api/analytics/profit-loss?timeframe=${timeframe}`).then(res => res.json()),
  });

  const { data: pnlEntries, isLoading: pnlLoading } = useQuery<PnlEntry[]>({
    queryKey: ["/api/pnl-entries"],
  });

  if (revenueLoading || plLoading || pnlLoading) {
    return (
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stageChartData = revenueData?.stageDistribution ? 
    Object.entries(revenueData.stageDistribution).map(([stage, count], index) => ({
      name: stage.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      value: count,
      fill: COLORS[index % COLORS.length]
    })) : [];

  const monthlyTrend = [
    { month: 'Jan', revenue: 850000, profit: 255000 },
    { month: 'Feb', revenue: 920000, profit: 276000 },
    { month: 'Mar', revenue: 780000, profit: 234000 },
    { month: 'Apr', revenue: 1100000, profit: 330000 },
    { month: 'May', revenue: 950000, profit: 285000 },
    { month: 'Jun', revenue: plData?.revenue || 1200000, profit: plData?.netProfit || 360000 },
  ];

  const kpiCards = [
    {
      title: "Total Pipeline Value",
      value: `₹${(revenueData?.pipelineValue || 0).toLocaleString()}`,
      description: "Weighted by probability",
      icon: Target,
      trend: "+12.5%",
      trendUp: true,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Confirmed Revenue", 
      value: `₹${(revenueData?.confirmedRevenue || 0).toLocaleString()}`,
      description: "Won deals this period",
      icon: DollarSign,
      trend: "+8.2%",
      trendUp: true,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    {
      title: "Net Profit",
      value: `₹${(plData?.netProfit || 0).toLocaleString()}`,
      description: `${(plData?.profitMargin || 0).toFixed(1)}% margin`,
      icon: TrendingUp,
      trend: "+15.3%",
      trendUp: true,
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    {
      title: "Active Leads",
      value: revenueData?.activeLeads || 0,
      description: `${(revenueData?.conversionRate || 0).toFixed(1)}% conversion rate`,
      icon: Users,
      trend: "+5.7%",
      trendUp: true,
      color: "text-rose-600",
      bgColor: "bg-rose-50"
    }
  ];

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">P&L Dashboard</h1>
          <p className="text-gray-600 mt-2">Track revenue, profitability, and business performance</p>
        </div>
        <Select value={timeframe} onValueChange={setTimeframe}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* P&L Summary Cards */}
      {pnlEntries && <AdminPnLDashboard pnlData={pnlEntries} />}

      {/* Charts and Export Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {pnlEntries && <PnLChart pnlData={pnlEntries} />}
        <ExportTools 
          leads={[]} 
          pnlEntries={pnlEntries || []} 
          type="pnl" 
        />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpiCards.map((kpi, index) => (
          <Card key={index} className={`${kpi.bgColor} border-0`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
                  <p className={`text-2xl font-bold ${kpi.color} mt-1`}>{kpi.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{kpi.description}</p>
                </div>
                <div className={`p-3 rounded-full ${kpi.color.replace('text-', 'bg-').replace('-600', '-100')}`}>
                  <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                </div>
              </div>
              <div className="flex items-center mt-4">
                {kpi.trendUp ? (
                  <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-red-500 mr-1" />
                )}
                <span className={`text-sm font-medium ${kpi.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                  {kpi.trend}
                </span>
                <span className="text-sm text-gray-500 ml-1">vs last period</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue & Profit Trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
              Revenue & Profit Trend
            </CardTitle>
            <CardDescription>Monthly performance over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, '']} />
                <Line type="monotone" dataKey="revenue" stroke="#f43f5e" strokeWidth={3} name="Revenue" />
                <Line type="monotone" dataKey="profit" stroke="#8b5cf6" strokeWidth={3} name="Net Profit" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pipeline Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2 text-purple-600" />
              Pipeline by Stage
            </CardTitle>
            <CardDescription>Current leads distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stageChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {stageChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* P&L Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="w-5 h-5 mr-2 text-green-600" />
              P&L Summary
            </CardTitle>
            <CardDescription>Detailed financial breakdown for {timeframe}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Total Revenue</span>
              <span className="text-lg font-bold text-green-600">₹{(plData?.revenue || 0).toLocaleString()}</span>
            </div>
            <Separator />
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Total Expenses</span>
              <span className="text-lg font-bold text-red-600">₹{(plData?.expenses || 0).toLocaleString()}</span>
            </div>
            <Separator />
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Net Profit</span>
              <span className="text-xl font-bold text-purple-600">₹{(plData?.netProfit || 0).toLocaleString()}</span>
            </div>
            
            <div className="mt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Profit Margin</span>
                <span className="text-sm font-semibold">{(plData?.profitMargin || 0).toFixed(1)}%</span>
              </div>
              <Progress value={plData?.profitMargin || 0} className="h-2" />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg mt-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Events Completed</span>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {plData?.eventCount || 0} events
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-orange-600" />
              Business Metrics
            </CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Lead Conversion Rate</span>
                <span className="text-sm font-bold text-green-600">{(revenueData?.conversionRate || 0).toFixed(1)}%</span>
              </div>
              <Progress value={revenueData?.conversionRate || 0} className="h-2" />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Average Deal Size</span>
                <span className="text-sm font-bold text-blue-600">
                  ₹{revenueData && revenueData.totalLeads > 0 
                    ? Math.round((revenueData.confirmedRevenue + revenueData.pipelineValue) / revenueData.totalLeads).toLocaleString()
                    : '0'
                  }
                </span>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{revenueData?.totalLeads || 0}</div>
                <div className="text-xs text-gray-600">Total Leads</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{revenueData?.activeLeads || 0}</div>
                <div className="text-xs text-gray-600">Active Leads</div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-rose-50 to-purple-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600">Revenue Target</div>
                  <div className="text-lg font-bold text-purple-600">₹25,00,000</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Achievement</div>
                  <div className="text-lg font-bold text-green-600">
                    {((plData?.revenue || 0) / 2500000 * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
              <Progress value={(plData?.revenue || 0) / 2500000 * 100} className="h-2 mt-2" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}