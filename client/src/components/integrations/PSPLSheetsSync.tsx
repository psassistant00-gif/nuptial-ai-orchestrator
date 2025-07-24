import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { ExternalLink, Download, RefreshCw, Calendar, Users, CheckCircle, AlertTriangle } from 'lucide-react';

interface SyncResult {
  success: boolean;
  count: number;
  errors: string[];
}

interface PSPLSyncResult {
  clients?: SyncResult;
  projects?: SyncResult;
}

export function PSPLSheetsSync() {
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncResults, setSyncResults] = useState<PSPLSyncResult | null>(null);
  const [dailyUpdate, setDailyUpdate] = useState<string>('');
  const { toast } = useToast();

  const performSync = async (operation: 'sync-clients' | 'sync-projects' | 'full-sync') => {
    setIsLoading(true);
    setSyncResults(null);
    
    try {
      const response = await fetch('/api/pspl-sheets/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation })
      });

      const result = await response.json();
      
      if (result.success) {
        setSyncResults(result.data);
        setLastSync(new Date());
        
        const totalImported = operation === 'full-sync' 
          ? (result.data.clients?.count || 0) + (result.data.projects?.count || 0)
          : result.data.count || 0;
          
        toast({
          title: "PSPL Sync Complete",
          description: `Successfully imported ${totalImported} records from your Google Sheets`,
        });
      } else {
        throw new Error(result.error || 'Sync failed');
      }
    } catch (error: any) {
      toast({
        title: "PSPL Sync Failed",
        description: error.message || 'Failed to sync with Google Sheets',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateSolUpdate = async () => {
    try {
      const response = await fetch('/api/pspl-sheets/daily-update');
      const result = await response.json();
      
      if (result.success) {
        setDailyUpdate(result.update);
        toast({
          title: "Sol Daily Update Generated",
          description: "Your empire status is ready",
        });
      }
    } catch (error) {
      toast({
        title: "Sol Update Failed",
        description: "Could not generate daily update",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* PSPL Sheets Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="h-5 w-5 text-blue-600" />
            PSPL Google Sheets Integration
          </CardTitle>
          <CardDescription>
            Sync your live client and project data from Google Sheets directly into Sol AI Orchestrator
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Sheet Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 bg-blue-50">
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-blue-600" />
                PSPL Client Sheet
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Your live client leads, contact info, status tracking
              </p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open('https://docs.google.com/spreadsheets/d/1lSwueQo8PR7yzi5tf81-_rStaY6ceKnrg0an0yvBCcM/edit?usp=sharing', '_blank')}
                className="w-full"
              >
                <ExternalLink className="h-3 w-3 mr-2" />
                Open Live Client Sheet
              </Button>
            </div>
            
            <div className="border rounded-lg p-4 bg-green-50">
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-green-600" />
                PSPL Project Sheet
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Your live tasks, timelines, vendor coordination
              </p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open('https://docs.google.com/spreadsheets/d/1Fg0LsQLElf48klFBgLPNdDY_UdscWfse/edit?usp=sharing', '_blank')}
                className="w-full"
              >
                <ExternalLink className="h-3 w-3 mr-2" />
                Open Live Project Sheet
              </Button>
            </div>
          </div>

          {/* Credentials Status */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Ready for activation:</strong> Your PSPL integration system is built and ready. 
              Add your Google Service Account credentials to enable live sync with your sheets.
            </AlertDescription>
          </Alert>

          <Separator />

          {/* Sync Controls */}
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={() => performSync('sync-clients')}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              {isLoading ? 'Syncing...' : 'Sync Clients'}
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => performSync('sync-projects')}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              {isLoading ? 'Syncing...' : 'Sync Projects'}
            </Button>
            
            <Button 
              variant="default"
              onClick={() => performSync('full-sync')}
              disabled={isLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? 'Full Sync in Progress...' : 'Full Sync'}
            </Button>
          </div>

          {/* Last Sync Status */}
          {lastSync && (
            <div className="text-sm text-muted-foreground">
              Last sync: {lastSync.toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sync Results */}
      {syncResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Sync Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {syncResults.clients && (
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <div className="font-medium">Client Data</div>
                  <div className="text-sm text-muted-foreground">
                    {syncResults.clients.count} leads imported
                  </div>
                </div>
                <Badge variant={syncResults.clients.success ? "default" : "destructive"}>
                  {syncResults.clients.success ? "Success" : "Failed"}
                </Badge>
              </div>
            )}
            
            {syncResults.projects && (
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div>
                  <div className="font-medium">Project Data</div>
                  <div className="text-sm text-muted-foreground">
                    {syncResults.projects.count} tasks imported
                  </div>
                </div>
                <Badge variant={syncResults.projects.success ? "default" : "destructive"}>
                  {syncResults.projects.success ? "Success" : "Failed"}
                </Badge>
              </div>
            )}

            {/* Show errors if any */}
            {(syncResults.clients?.errors?.length || syncResults.projects?.errors?.length) && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Some records could not be imported. Check the console for details.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Sol Daily Update Generator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-purple-600">✨</span>
            Sol Daily Update
          </CardTitle>
          <CardDescription>
            Generate your morning empire status based on current data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={generateSolUpdate}
            variant="outline"
            className="w-full"
          >
            <Download className="h-4 w-4 mr-2" />
            Generate Sol's Daily Update
          </Button>

          {dailyUpdate && (
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <pre className="whitespace-pre-wrap text-sm font-mono">
                {dailyUpdate}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Mapping Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Data Mapping Guide</CardTitle>
          <CardDescription>
            How your Google Sheets columns map to Sol AI fields
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Client Sheet Mapping</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Client Name</span>
                  <span className="text-muted-foreground">→ Lead Name</span>
                </div>
                <div className="flex justify-between">
                  <span>Client Number</span>
                  <span className="text-muted-foreground">→ Contact</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className="text-muted-foreground">→ Pipeline Stage</span>
                </div>
                <div className="flex justify-between">
                  <span>Coordinator Assigned</span>
                  <span className="text-muted-foreground">→ Planner</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Project Sheet Mapping</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Task / Deliverable</span>
                  <span className="text-muted-foreground">→ Task Title</span>
                </div>
                <div className="flex justify-between">
                  <span>Team Assigned</span>
                  <span className="text-muted-foreground">→ Owner</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className="text-muted-foreground">→ Task Status</span>
                </div>
                <div className="flex justify-between">
                  <span>Due Date</span>
                  <span className="text-muted-foreground">→ Deadline</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}