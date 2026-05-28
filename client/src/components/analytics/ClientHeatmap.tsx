// @ts-nocheck
import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MousePointer, Eye, Clock, TrendingUp } from 'lucide-react';

interface HeatmapData {
  x: number;
  y: number;
  intensity: number;
  action: string;
  timestamp: string;
}

interface ClientHeatmapProps {
  leadId?: string;
  timeRange?: '1h' | '24h' | '7d' | '30d';
}

export function ClientHeatmap({ leadId, timeRange = '24h' }: ClientHeatmapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedAction, setSelectedAction] = useState<'all' | 'click' | 'scroll' | 'hover'>('all');

  const { data: heatmapData = [] } = useQuery<HeatmapData[]>({
    queryKey: ['/api/client-access-logs/heatmap', leadId, timeRange, selectedAction],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: sessionStats } = useQuery({
    queryKey: ['/api/client-access-logs/stats', leadId, timeRange],
  });

  useEffect(() => {
    if (!canvasRef.current || !heatmapData.length) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to container
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Create heatmap visualization
    const maxIntensity = Math.max(...heatmapData.map(d => d.intensity));
    
    heatmapData.forEach(point => {
      const intensity = point.intensity / maxIntensity;
      const radius = Math.max(20, intensity * 50);
      
      // Create radial gradient for heatmap effect
      const gradient = ctx.createRadialGradient(
        point.x, point.y, 0,
        point.x, point.y, radius
      );
      
      const alpha = intensity * 0.6;
      gradient.addColorStop(0, `rgba(255, 0, 0, ${alpha})`);
      gradient.addColorStop(0.5, `rgba(255, 165, 0, ${alpha * 0.5})`);
      gradient.addColorStop(1, `rgba(255, 255, 0, 0)`);
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // Add interaction indicators
    heatmapData.forEach(point => {
      if (point.action === 'click') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

  }, [heatmapData]);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex gap-4 items-center">
        <Select value={selectedAction} onValueChange={(value: any) => setSelectedAction(value)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="click">Clicks Only</SelectItem>
            <SelectItem value="scroll">Scrolls Only</SelectItem>
            <SelectItem value="hover">Hovers Only</SelectItem>
          </SelectContent>
        </Select>
        
        <Badge variant="outline" className="flex items-center gap-1">
          <Eye className="w-3 h-3" />
          {heatmapData.length} interactions
        </Badge>
      </div>

      {/* Stats Cards */}
      {sessionStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <MousePointer className="w-4 h-4 text-blue-600" />
                <div>
                  <div className="text-2xl font-bold">{sessionStats.totalClicks}</div>
                  <div className="text-xs text-gray-500">Total Clicks</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-green-600" />
                <div>
                  <div className="text-2xl font-bold">{Math.round(sessionStats.avgTimeSpent)}s</div>
                  <div className="text-xs text-gray-500">Avg Time on Page</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <div>
                  <div className="text-2xl font-bold">{sessionStats.uniquePages}</div>
                  <div className="text-xs text-gray-500">Pages Visited</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-orange-600" />
                <div>
                  <div className="text-2xl font-bold">{sessionStats.sessions}</div>
                  <div className="text-xs text-gray-500">Total Sessions</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Heatmap Visualization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-red-600" />
            Client Interaction Heatmap
          </CardTitle>
          <CardDescription>
            Visual representation of where clients spend their time and interact most
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative w-full h-96 bg-gray-50 rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full"
              style={{ mixBlendMode: 'multiply' }}
            />
            
            {heatmapData.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No interaction data available</p>
                  <p className="text-sm">Heatmap will appear as clients use the portal</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-yellow-400 to-red-600"></div>
                <span>High Activity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-400 to-yellow-400"></div>
                <span>Medium Activity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-white border border-gray-800"></div>
                <span>Click Points</span>
              </div>
            </div>
            <div>
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest client interactions and page visits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {heatmapData.slice(0, 10).map((activity, index) => (
              <div key={index} className="flex justify-between items-center p-2 text-sm bg-gray-50 rounded">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {activity.action}
                  </Badge>
                  <span>at ({Math.round(activity.x)}, {Math.round(activity.y)})</span>
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(activity.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}