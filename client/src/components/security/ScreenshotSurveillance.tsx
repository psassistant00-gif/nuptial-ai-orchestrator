// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, Eye, Shield, AlertTriangle, CheckCircle, Clock, Filter } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { formatDistanceToNow } from 'date-fns';

interface ScreenshotLog {
  id: string;
  userId: string;
  userName: string;
  screenName: string;
  timestamp: string;
  triggerType: 'manual' | 'auto' | 'alert';
  aiFlag: 'clean' | 'moderate' | 'red_flag';
  reviewed: boolean;
  reviewedBy?: string;
  notes?: string;
}

export function ScreenshotSurveillance() {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'flagged'>('all');
  const [filterUser, setFilterUser] = useState<string>('all');
  const queryClient = useQueryClient();

  const { data: screenshots = [] } = useQuery<ScreenshotLog[]>({
    queryKey: ['/api/screenshot-logs', filterStatus, filterUser],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: users = [] } = useQuery({
    queryKey: ['/api/users'],
  });

  const reviewScreenshotMutation = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: 'approved' | 'flagged'; notes?: string }) =>
      apiRequest(`/api/screenshot-logs/${id}/review`, {
        method: 'PATCH',
        body: { status, notes }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/screenshot-logs'] });
    },
  });

  const captureScreenshotMutation = useMutation({
    mutationFn: (userId: string) =>
      apiRequest(`/api/screenshots/capture`, {
        method: 'POST',
        body: { userId, triggerType: 'manual' }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/screenshot-logs'] });
    },
  });

  const getAIFlagColor = (flag: string) => {
    switch (flag) {
      case 'clean': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'red_flag': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAIFlagIcon = (flag: string) => {
    switch (flag) {
      case 'clean': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'moderate': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'red_flag': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTriggerTypeColor = (type: string) => {
    switch (type) {
      case 'manual': return 'bg-blue-100 text-blue-800';
      case 'auto': return 'bg-purple-100 text-purple-800';
      case 'alert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredScreenshots = screenshots.filter(screenshot => {
    if (filterStatus === 'pending' && screenshot.reviewed) return false;
    if (filterStatus === 'flagged' && screenshot.aiFlag === 'clean') return false;
    if (filterUser !== 'all' && screenshot.userId !== filterUser) return false;
    return true;
  });

  const stats = {
    total: screenshots.length,
    pending: screenshots.filter(s => !s.reviewed).length,
    flagged: screenshots.filter(s => s.aiFlag === 'red_flag').length,
    clean: screenshots.filter(s => s.aiFlag === 'clean').length,
  };

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-indigo-600" />
                Screenshot Surveillance System
              </CardTitle>
              <CardDescription>
                AI-powered client activity monitoring and content classification
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-600 font-medium">Live Monitoring</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Screenshots</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
              <div className="text-sm text-gray-600">Pending Review</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats.flagged}</div>
              <div className="text-sm text-gray-600">Flagged Content</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.clean}</div>
              <div className="text-sm text-gray-600">Clean & Approved</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters & Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filters & Controls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">User:</span>
              <Select value={filterUser} onValueChange={setFilterUser}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {users.map((user: any) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={() => captureScreenshotMutation.mutate('all')}
              disabled={captureScreenshotMutation.isPending}
              className="ml-auto"
            >
              <Camera className="w-4 h-4 mr-2" />
              Capture All Screens
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Screenshot Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Screenshots ({filteredScreenshots.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredScreenshots.length === 0 ? (
              <div className="text-center py-8">
                <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No screenshots found</h3>
                <p className="text-gray-500">No screenshots match your current filters</p>
              </div>
            ) : (
              filteredScreenshots.map((screenshot) => (
                <div
                  key={screenshot.id}
                  className={`p-4 border rounded-lg ${
                    screenshot.aiFlag === 'red_flag' ? 'border-red-200 bg-red-50' :
                    screenshot.aiFlag === 'moderate' ? 'border-yellow-200 bg-yellow-50' :
                    'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getAIFlagIcon(screenshot.aiFlag)}
                        <span className="font-medium">{screenshot.userName}</span>
                      </div>
                      <Badge className={getAIFlagColor(screenshot.aiFlag)}>
                        {screenshot.aiFlag.replace('_', ' ').toUpperCase()}
                      </Badge>
                      <Badge className={getTriggerTypeColor(screenshot.triggerType)}>
                        {screenshot.triggerType.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(screenshot.timestamp), { addSuffix: true })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Screen:</strong> {screenshot.screenName}
                      </p>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Trigger:</strong> {screenshot.triggerType === 'manual' ? 'Manual capture' : 
                          screenshot.triggerType === 'auto' ? 'Automatic monitoring' : 'Security alert'}
                      </p>
                      {screenshot.notes && (
                        <p className="text-sm text-gray-600">
                          <strong>Notes:</strong> {screenshot.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {!screenshot.reviewed && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => reviewScreenshotMutation.mutate({ 
                              id: screenshot.id, 
                              status: 'approved' 
                            })}
                            disabled={reviewScreenshotMutation.isPending}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => reviewScreenshotMutation.mutate({ 
                              id: screenshot.id, 
                              status: 'flagged',
                              notes: 'Flagged for security review'
                            })}
                            disabled={reviewScreenshotMutation.isPending}
                          >
                            <AlertTriangle className="w-4 h-4 mr-1" />
                            Flag
                          </Button>
                        </>
                      )}
                      {screenshot.reviewed && (
                        <Badge variant="outline">
                          Reviewed by {screenshot.reviewedBy}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Classification Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            AI Classification System
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <div className="font-medium text-green-900">Clean</div>
                <div className="text-sm text-green-600">Standard work activity detected</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <div>
                <div className="font-medium text-yellow-900">Moderate</div>
                <div className="text-sm text-yellow-600">Unusual activity requiring review</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div>
                <div className="font-medium text-red-900">Red Flag</div>
                <div className="text-sm text-red-600">Potential security concern detected</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}