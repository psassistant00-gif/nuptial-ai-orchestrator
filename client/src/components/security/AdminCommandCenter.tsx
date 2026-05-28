// @ts-nocheck
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  AlertTriangle, 
  Eye, 
  Camera, 
  Clock, 
  CheckCircle,
  XCircle,
  TrendingUp,
  Users,
  Activity
} from 'lucide-react';
import { ScreenshotSurveillance } from './ScreenshotSurveillance';
import { apiRequest } from '@/lib/queryClient';
import { formatDistanceToNow } from 'date-fns';

interface SecurityAlert {
  id: string;
  alertType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  userId: string;
  message: string;
  metadata: any;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
  user?: {
    name: string;
    email: string;
  };
}

interface ScreenshotLog {
  id: string;
  userId: string;
  screenName: string;
  timestamp: string;
  triggerType: string;
  aiFlag: 'clean' | 'moderate' | 'red_flag';
  reviewed: boolean;
  user?: {
    name: string;
    email: string;
  };
}

export function AdminCommandCenter() {
  const queryClient = useQueryClient();

  const { data: alerts = [] } = useQuery<SecurityAlert[]>({
    queryKey: ['/api/security-alerts'],
  });

  const { data: screenshots = [] } = useQuery<ScreenshotLog[]>({
    queryKey: ['/api/screenshot-logs'],
  });

  const { data: accessLogs = [] } = useQuery({
    queryKey: ['/api/client-access-logs'],
  });

  const resolveAlertMutation = useMutation({
    mutationFn: (alertId: string) =>
      apiRequest(`/api/security-alerts/${alertId}/resolve`, 'PATCH'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/security-alerts'] });
    },
  });

  const markScreenshotReviewedMutation = useMutation({
    mutationFn: (screenshotId: string) =>
      apiRequest(`/api/screenshot-logs/${screenshotId}/review`, 'PATCH'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/screenshot-logs'] });
    },
  });

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getFlagColor = (flag: string) => {
    switch (flag) {
      case 'red_flag': return 'bg-red-100 text-red-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'clean': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const unresolvedAlerts = alerts.filter(alert => !alert.resolved);
  const redFlagScreenshots = screenshots.filter(s => s.aiFlag === 'red_flag' && !s.reviewed);
  const recentActivity = accessLogs.slice(0, 10);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Command Center</h1>
          <p className="text-gray-600">Security monitoring and system oversight</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1">
            <Activity className="w-4 h-4 mr-1" />
            System Active
          </Badge>
        </div>
      </div>

      {/* Security Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{unresolvedAlerts.length}</div>
            <p className="text-xs text-gray-500 mt-1">Require attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Red Flag Screenshots
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{redFlagScreenshots.length}</div>
            <p className="text-xs text-gray-500 mt-1">Need review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Total Screenshots
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{screenshots.length}</div>
            <p className="text-xs text-gray-500 mt-1">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Active Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{new Set(accessLogs.map(log => log.sessionId)).size}</div>
            <p className="text-xs text-gray-500 mt-1">Currently online</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="alerts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="alerts">Security Alerts</TabsTrigger>
          <TabsTrigger value="screenshots">Screenshot Logs</TabsTrigger>
          <TabsTrigger value="access">Access Tracking</TabsTrigger>
          <TabsTrigger value="analytics">Security Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-600" />
                Security Alerts ({unresolvedAlerts.length} unresolved)
              </CardTitle>
              <CardDescription>Critical security events requiring immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              {unresolvedAlerts.length > 0 ? (
                <div className="space-y-3">
                  {unresolvedAlerts.map((alert) => (
                    <div key={alert.id} className={`p-4 rounded-lg border ${getAlertSeverityColor(alert.severity)}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold">{alert.alertType.replace(/_/g, ' ').toUpperCase()}</h4>
                          <p className="text-sm opacity-90">{alert.message}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={getAlertSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                          <Button
                            size="sm"
                            onClick={() => resolveAlertMutation.mutate(alert.id)}
                            disabled={resolveAlertMutation.isPending}
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Resolve
                          </Button>
                        </div>
                      </div>
                      <div className="text-xs opacity-75">
                        {formatDistanceToNow(new Date(alert.createdAt))} ago
                        {alert.user && ` • ${alert.user.name} (${alert.user.email})`}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No active security alerts</p>
                  <p className="text-sm">All systems are secure</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="screenshots" className="space-y-4">
          <ScreenshotSurveillance />
        </TabsContent>

        <TabsContent value="access" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-orange-600" />
                Screenshot Surveillance
              </CardTitle>
              <CardDescription>Monitored screenshot attempts and security captures</CardDescription>
            </CardHeader>
            <CardContent>
              {screenshots.length > 0 ? (
                <div className="space-y-3">
                  {screenshots.slice(0, 10).map((screenshot) => (
                    <div key={screenshot.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium">{screenshot.user?.name || 'Unknown User'}</div>
                        <div className="text-sm text-gray-600">
                          {screenshot.screenName} • {screenshot.triggerType}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(screenshot.timestamp))} ago
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getFlagColor(screenshot.aiFlag)}>
                          {screenshot.aiFlag.replace('_', ' ')}
                        </Badge>
                        {!screenshot.reviewed && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markScreenshotReviewedMutation.mutate(screenshot.id)}
                            disabled={markScreenshotReviewedMutation.isPending}
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Review
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Camera className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No screenshot activity detected</p>
                  <p className="text-sm">Screenshot surveillance is active and monitoring</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Client Access Tracking
              </CardTitle>
              <CardDescription>Real-time user activity and interaction heatmap</CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivity.length > 0 ? (
                <div className="space-y-2">
                  {recentActivity.map((log: any) => (
                    <div key={log.id} className="flex justify-between items-center p-2 text-sm bg-gray-50 rounded">
                      <div>
                        <span className="font-medium">{log.action}</span> on {log.pageUrl}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(log.timestamp))} ago
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No recent access activity</p>
                  <p className="text-sm">User tracking data will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Security Analytics
              </CardTitle>
              <CardDescription>System security metrics and trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {screenshots.filter(s => s.aiFlag === 'clean').length}
                  </div>
                  <div className="text-sm text-gray-600">Clean Screenshots</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">
                    {screenshots.filter(s => s.aiFlag === 'moderate').length}
                  </div>
                  <div className="text-sm text-gray-600">Moderate Risk</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {screenshots.filter(s => s.aiFlag === 'red_flag').length}
                  </div>
                  <div className="text-sm text-gray-600">High Risk</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}