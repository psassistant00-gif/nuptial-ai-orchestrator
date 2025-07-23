import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, BarChart3, PieChart } from 'lucide-react';
import type { PnlEntry } from '@shared/schema';
import { useState } from 'react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface PnLChartProps {
  pnlData: PnlEntry[];
}

export function PnLChart({ pnlData }: PnLChartProps) {
  const [chartType, setChartType] = useState<'line' | 'bar' | 'pie'>('line');

  // Prepare data for charts
  const chartData = {
    labels: pnlData.map(entry => entry.eventName || `Event ${entry.id.slice(0, 8)}`),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: pnlData.map(e => Number(e.revenue) || 0),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Expenses (₹)',
        data: pnlData.map(e => Number(e.expenses) || 0),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Net Profit (₹)',
        data: pnlData.map(e => Number(e.netProfit) || 0),
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
      }
    ],
  };

  // Pie chart data for profit distribution
  const pieData = {
    labels: pnlData.map(entry => entry.eventName || `Event ${entry.id.slice(0, 8)}`),
    datasets: [
      {
        label: 'Profit Distribution',
        data: pnlData.map(e => Math.max(0, Number(e.netProfit) || 0)), // Only positive profits
        backgroundColor: [
          '#F43F5E',
          '#EC4899',
          '#8B5CF6',
          '#3B82F6',
          '#06B6D4',
          '#10B981',
          '#84CC16',
          '#EAB308',
          '#F97316',
          '#EF4444',
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'P&L Analysis by Event',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ₹${context.parsed.y?.toLocaleString()}`;
          }
        }
      }
    },
    scales: chartType !== 'pie' ? {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) {
            return '₹' + value.toLocaleString();
          }
        }
      }
    } : undefined,
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: 'Profit Distribution by Event',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ₹${context.parsed.toLocaleString()} (${percentage}%)`;
          }
        }
      }
    },
  };

  const renderChart = () => {
    switch (chartType) {
      case 'line':
        return <Line data={chartData} options={chartOptions} />;
      case 'bar':
        return <Bar data={chartData} options={chartOptions} />;
      case 'pie':
        return <Pie data={pieData} options={pieOptions} />;
      default:
        return <Line data={chartData} options={chartOptions} />;
    }
  };

  return (
    <Card className="col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              P&L Analysis Charts
            </CardTitle>
            <CardDescription>
              Visual representation of revenue, expenses, and profits across events
            </CardDescription>
          </div>
          <Select value={chartType} onValueChange={(value: 'line' | 'bar' | 'pie') => setChartType(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="line">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Line
                </div>
              </SelectItem>
              <SelectItem value="bar">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Bar
                </div>
              </SelectItem>
              <SelectItem value="pie">
                <div className="flex items-center gap-2">
                  <PieChart className="w-4 h-4" />
                  Pie
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-96">
          {pnlData.length > 0 ? (
            renderChart()
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No P&L data available for charting</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}