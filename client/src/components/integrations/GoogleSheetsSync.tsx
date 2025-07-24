import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  FileSpreadsheet, 
  Download, 
  Upload, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Users,
  Calendar,
  Building
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface SyncResult {
  success: boolean;
  direction: string;
  dataType: string;
  syncResults: {
    guests: number;
    tasks: number;
    vendors: number;
  };
  message: string;
}

export function GoogleSheetsSync() {
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [syncDirection, setSyncDirection] = useState<'import' | 'export'>('import');
  const [dataType, setDataType] = useState<'all' | 'guests' | 'tasks' | 'vendors'>('all');
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const connectMutation = useMutation({
    mutationFn: (spreadsheetId: string) =>
      apiRequest('/api/google-sheets/connect', {
        method: 'POST',
        body: { spreadsheetId }
      }),
    onSuccess: (data) => {
      if (data.success) {
        setIsConnected(true);
        toast({
          title: "Connected Successfully",
          description: "Google Sheets integration is now active",
        });
      }
    },
    onError: () => {
      toast({
        title: "Connection Failed",
        description: "Unable to connect to Google Sheets. Check your spreadsheet ID and permissions.",
        variant: "destructive",
      });
    },
  });

  const syncMutation = useMutation({
    mutationFn: ({ direction, dataType }: { direction: string; dataType: string }) =>
      apiRequest('/api/google-sheets/sync', {
        method: 'POST',
        body: { direction, dataType }
      }),
    onSuccess: (data: SyncResult) => {
      setLastSyncResult(data);
      
      // Invalidate relevant queries to refresh data
      if (data.syncResults.guests > 0) {
        queryClient.invalidateQueries({ queryKey: ['/api/guests'] });
      }
      if (data.syncResults.tasks > 0) {
        queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      }
      if (data.syncResults.vendors > 0) {
        queryClient.invalidateQueries({ queryKey: ['/api/vendors'] });
      }

      toast({
        title: "Sync Completed",
        description: data.message,
      });
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Unable to sync data with Google Sheets",
        variant: "destructive",
      });
    },
  });

  const handleConnect = () => {
    if (!spreadsheetId.trim()) {
      toast({
        title: "Missing Spreadsheet ID",
        description: "Please enter your Google Sheets ID",
        variant: "destructive",
      });
      return;
    }
    connectMutation.mutate(spreadsheetId);
  };

  const handleSync = () => {
    if (!isConnected) {
      toast({
        title: "Not Connected",
        description: "Please connect to Google Sheets first",
        variant: "destructive",
      });
      return;
    }
    syncMutation.mutate({ direction: syncDirection, dataType });
  };

  const getDataTypeIcon = (type: string) => {
    switch (type) {
      case 'guests': return <Users className="w-4 h-4" />;
      case 'tasks': return <Calendar className="w-4 h-4" />;
      case 'vendors': return <Building className="w-4 h-4" />;
      default: return <FileSpreadsheet className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Connection Setup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-green-600" />
            Google Sheets Integration
          </CardTitle>
          <CardDescription>
            Connect your existing Google Sheets for seamless data synchronization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isConnected ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="spreadsheet-id">Google Sheets ID</Label>
                <Input
                  id="spreadsheet-id"
                  placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                />
                <p className="text-sm text-gray-500">
                  Copy the ID from your Google Sheets URL (between /d/ and /edit)
                </p>
              </div>
              
              <Button 
                onClick={handleConnect}
                disabled={connectMutation.isPending}
                className="w-full"
              >
                {connectMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                    Connect to Google Sheets
                  </>
                )}
              </Button>
            </>
          ) : (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Successfully connected to Google Sheets. You can now sync your data.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Sync Configuration */}
      {isConnected && (
        <Card>
          <CardHeader>
            <CardTitle>Data Synchronization</CardTitle>
            <CardDescription>
              Import data from Google Sheets or export current data to sheets
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Sync Direction</Label>
                <Select value={syncDirection} onValueChange={(value: 'import' | 'export') => setSyncDirection(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="import">
                      <div className="flex items-center gap-2">
                        <Download className="w-4 h-4" />
                        Import from Sheets
                      </div>
                    </SelectItem>
                    <SelectItem value="export">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4" />
                        Export to Sheets
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Data Type</Label>
                <Select value={dataType} onValueChange={(value: 'all' | 'guests' | 'tasks' | 'vendors') => setDataType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4" />
                        All Data
                      </div>
                    </SelectItem>
                    <SelectItem value="guests">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Guests Only
                      </div>
                    </SelectItem>
                    <SelectItem value="tasks">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Tasks Only
                      </div>
                    </SelectItem>
                    <SelectItem value="vendors">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4" />
                        Vendors Only
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              onClick={handleSync}
              disabled={syncMutation.isPending}
              className="w-full"
            >
              {syncMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  {syncDirection === 'import' ? (
                    <Download className="w-4 h-4 mr-2" />
                  ) : (
                    <Upload className="w-4 h-4 mr-2" />
                  )}
                  {syncDirection === 'import' ? 'Import' : 'Export'} {dataType === 'all' ? 'All Data' : dataType}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Sync Results */}
      {lastSyncResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {lastSyncResult.success ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600" />
              )}
              Last Sync Result
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm">{lastSyncResult.message}</p>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium">Guests</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {lastSyncResult.syncResults.guests}
                  </div>
                </div>
                
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">Tasks</span>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {lastSyncResult.syncResults.tasks}
                  </div>
                </div>
                
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Building className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium">Vendors</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">
                    {lastSyncResult.syncResults.vendors}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="font-medium mb-2">Sheet Structure Required:</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• <strong>Guests Sheet:</strong> Name, Email, Phone, Category, RSVP Status, Dietary Requirements, Family Size, Accommodation, Wedding ID</li>
                <li>• <strong>Tasks Sheet:</strong> Title, Description, Assigned To, Priority, Status, Due Date, Category, Wedding ID</li>
                <li>• <strong>Vendors Sheet:</strong> Name, Category, Contact, Phone, Rating, Price Range, Location, Services, Status, Notes</li>
              </ul>
            </div>
            
            <div className="p-3 bg-yellow-50 rounded-lg">
              <h4 className="font-medium mb-2">To Share Your Google Sheet:</h4>
              <ol className="space-y-1 text-gray-600">
                <li>1. Open your Google Sheet</li>
                <li>2. Click "Share" → "Anyone with the link" → "Viewer"</li>
                <li>3. Copy the sheet ID from the URL</li>
                <li>4. Paste it above and click Connect</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}