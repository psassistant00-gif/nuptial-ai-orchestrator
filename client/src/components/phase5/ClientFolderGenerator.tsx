import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { AddButton } from '@/components/shared/AddButton';
import { 
  Folder, 
  FileText, 
  Download, 
  Upload, 
  Share, 
  Lock, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  User,
  DollarSign,
  Camera,
  FileImage,
  FileText as FilePdf,
  FileText as FileSpreadsheet,
  FolderOpen,
  Archive,
  Cloud
} from 'lucide-react';

interface ClientFolder {
  id: string;
  clientName: string;
  eventDate: string;
  eventType: string;
  status: 'Active' | 'Completed' | 'Archived';
  createdDate: string;
  lastUpdated: string;
  documents: FolderDocument[];
  contracts: Contract[];
  storageLocation: 'Google Drive' | 'Local DB' | 'Cloud Storage';
  accessLevel: 'Client & Planner' | 'Planner Only' | 'Admin Only';
  autoBackup: boolean;
}

interface FolderDocument {
  id: string;
  name: string;
  type: 'contract' | 'invoice' | 'timeline' | 'vendor-info' | 'photos' | 'correspondence' | 'checklist';
  fileType: 'pdf' | 'docx' | 'xlsx' | 'jpg' | 'png' | 'txt';
  size: string;
  uploadDate: string;
  uploadedBy: string;
  isShared: boolean;
  version: number;
}

interface Contract {
  id: string;
  name: string;
  type: 'Master Agreement' | 'Venue Contract' | 'Vendor Agreement' | 'Amendment';
  status: 'Draft' | 'Sent for Review' | 'Signed' | 'Executed';
  signedDate?: string;
  value: number;
  signatories: string[];
}

interface FolderTemplate {
  id: string;
  name: string;
  eventType: string;
  folders: string[];
  documents: string[];
  automations: string[];
}

export function ClientFolderGenerator() {
  const [selectedFolder, setSelectedFolder] = useState<ClientFolder | null>(null);
  const [activeTab, setActiveTab] = useState('folders');
  const [generatingFolder, setGeneratingFolder] = useState(false);

  const [clientFolders] = useState<ClientFolder[]>([
    {
      id: '1',
      clientName: 'Priya & Rajesh Kumar',
      eventDate: '2025-12-15',
      eventType: 'Royal Palace Wedding',
      status: 'Active',
      createdDate: '2025-07-24',
      lastUpdated: '2025-07-24',
      storageLocation: 'Google Drive',
      accessLevel: 'Client & Planner',
      autoBackup: true,
      documents: [
        {
          id: '1',
          name: 'Master Wedding Contract',
          type: 'contract',
          fileType: 'pdf',
          size: '2.3 MB',
          uploadDate: '2025-07-24',
          uploadedBy: 'Lead Planner',
          isShared: true,
          version: 2
        },
        {
          id: '2',
          name: 'Venue Booking Confirmation',
          type: 'vendor-info',
          fileType: 'pdf',
          size: '1.1 MB',
          uploadDate: '2025-07-24',
          uploadedBy: 'Venue Coordinator',
          isShared: true,
          version: 1
        },
        {
          id: '3',
          name: 'Wedding Timeline Draft',
          type: 'timeline',
          fileType: 'xlsx',
          size: '450 KB',
          uploadDate: '2025-07-24',
          uploadedBy: 'Event Coordinator',
          isShared: false,
          version: 3
        },
        {
          id: '4',
          name: 'Engagement Photos',
          type: 'photos',
          fileType: 'jpg',
          size: '15.2 MB',
          uploadDate: '2025-07-23',
          uploadedBy: 'Client',
          isShared: true,
          version: 1
        }
      ],
      contracts: [
        {
          id: '1',
          name: 'PSPL Master Wedding Agreement',
          type: 'Master Agreement',
          status: 'Signed',
          signedDate: '2025-07-24',
          value: 3500000,
          signatories: ['Priya Kumar', 'Rajesh Kumar', 'PSPL Weddings']
        },
        {
          id: '2',
          name: 'Palace Venue Contract',
          type: 'Venue Contract',
          status: 'Sent for Review',
          value: 1200000,
          signatories: ['Palace Management', 'PSPL Weddings']
        }
      ]
    },
    {
      id: '2',
      clientName: 'Aarti & Vikram Singh',
      eventDate: '2026-02-14',
      eventType: 'Beach Destination Wedding',
      status: 'Active',
      createdDate: '2025-07-20',
      lastUpdated: '2025-07-23',
      storageLocation: 'Cloud Storage',
      accessLevel: 'Client & Planner',
      autoBackup: true,
      documents: [
        {
          id: '5',
          name: 'Initial Consultation Notes',
          type: 'correspondence',
          fileType: 'docx',
          size: '120 KB',
          uploadDate: '2025-07-20',
          uploadedBy: 'Lead Planner',
          isShared: false,
          version: 1
        }
      ],
      contracts: [
        {
          id: '3',
          name: 'Planning Services Agreement',
          type: 'Master Agreement',
          status: 'Draft',
          value: 2800000,
          signatories: []
        }
      ]
    }
  ]);

  const [folderTemplates] = useState<FolderTemplate[]>([
    {
      id: '1',
      name: 'Royal Palace Wedding',
      eventType: 'Palace Wedding',
      folders: [
        'Contracts & Legal',
        'Venue Documentation',
        'Vendor Agreements',
        'Financial Records',
        'Timeline & Planning',
        'Guest Management',
        'Photography & Media',
        'Correspondence',
        'Checklists & Forms',
        'Final Documentation'
      ],
      documents: [
        'Master Wedding Contract',
        'Venue Booking Agreement',
        'Catering Contract',
        'Photography Agreement',
        'Decoration Contract',
        'Transportation Agreement',
        'Insurance Documents',
        'Payment Schedule',
        'Guest List Template',
        'Timeline Template'
      ],
      automations: [
        'Auto-backup to Google Drive',
        'Contract expiry notifications',
        'Document version control',
        'Client access permissions',
        'Vendor document sharing'
      ]
    },
    {
      id: '2',
      name: 'Beach Destination Wedding',
      eventType: 'Beach Wedding',
      folders: [
        'Contracts & Legal',
        'Travel & Accommodation',
        'Venue & Permits',
        'Vendor Coordination',
        'Guest Experience',
        'Timeline & Logistics',
        'Photography & Media',
        'Weather Contingency',
        'Local Regulations',
        'Final Documentation'
      ],
      documents: [
        'Destination Wedding Contract',
        'Resort Booking Confirmation',
        'Travel Coordination Plan',
        'Group Accommodation Bookings',
        'Local Vendor Agreements',
        'Weather Backup Plan',
        'Guest Welcome Package',
        'Activity Coordination',
        'Local Permits & Licenses',
        'Transportation Logistics'
      ],
      automations: [
        'Travel document reminders',
        'Weather monitoring alerts',
        'Group booking confirmations',
        'Local vendor coordination',
        'Guest communication automation'
      ]
    }
  ]);

  const generateClientFolder = async (clientName: string, eventType: string) => {
    setGeneratingFolder(true);
    
    // Simulate folder generation process
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    console.log(`Generated folder structure for ${clientName} - ${eventType}`);
    setGeneratingFolder(false);
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'pdf': return <FileText className="w-4 h-4 text-red-600" />;
      case 'docx': return <FileText className="w-4 h-4 text-blue-600" />;
      case 'xlsx': return <FileText className="w-4 h-4 text-green-600" />;
      case 'jpg': case 'png': return <FileImage className="w-4 h-4 text-purple-600" />;
      default: return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getContractStatusColor = (status: string) => {
    switch (status) {
      case 'Signed': return 'bg-green-100 text-green-800';
      case 'Executed': return 'bg-blue-100 text-blue-800';
      case 'Sent for Review': return 'bg-yellow-100 text-yellow-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateFolderProgress = (folder: ClientFolder) => {
    const totalContracts = folder.contracts.length;
    const signedContracts = folder.contracts.filter(c => c.status === 'Signed' || c.status === 'Executed').length;
    return totalContracts > 0 ? (signedContracts / totalContracts) * 100 : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Client Folder Generator</h2>
          <p className="text-gray-600">Auto-generate organized client folders with Google Drive integration</p>
        </div>
        <div className="flex gap-2">
          <AddButton
            label="Generate Folder"
            onClick={() => generateClientFolder('New Client', 'Wedding')}
            className="bg-blue-600 text-white"
            icon={<FolderOpen className="w-4 h-4" />}
          />
          <AddButton
            label="Upload Documents"
            onClick={() => console.log('Upload documents')}
            variant="outline"
            icon={<Upload className="w-4 h-4" />}
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="folders">Client Folders</TabsTrigger>
          <TabsTrigger value="templates">Folder Templates</TabsTrigger>
          <TabsTrigger value="storage">Storage Settings</TabsTrigger>
          <TabsTrigger value="analytics">Usage Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="folders" className="space-y-6">
          {/* Folder Generation Progress */}
          {generatingFolder && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <div className="flex-1">
                    <h4 className="font-medium text-blue-900">Generating Client Folder Structure</h4>
                    <p className="text-blue-700 text-sm">Creating folders, uploading templates, setting permissions...</p>
                    <Progress value={65} className="mt-2 h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Client Folders Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {clientFolders.map((folder) => (
              <Card 
                key={folder.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setSelectedFolder(folder)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Folder className="w-5 h-5 text-blue-600" />
                      <CardTitle className="text-lg">{folder.clientName}</CardTitle>
                    </div>
                    <Badge className={getStatusColor(folder.status)}>
                      {folder.status}
                    </Badge>
                  </div>
                  <CardDescription>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{folder.eventType} • {new Date(folder.eventDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Cloud className="w-4 h-4" />
                        <span>{folder.storageLocation} • {folder.accessLevel}</span>
                      </div>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Completion Progress</span>
                      <span className="text-sm text-gray-600">{calculateFolderProgress(folder).toFixed(0)}%</span>
                    </div>
                    <Progress value={calculateFolderProgress(folder)} className="h-2" />
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <div className="font-medium">{folder.documents.length}</div>
                      <div className="text-gray-600">Documents</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <div className="font-medium">{folder.contracts.length}</div>
                      <div className="text-gray-600">Contracts</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <div className="font-medium">{folder.contracts.filter(c => c.status === 'Signed').length}</div>
                      <div className="text-gray-600">Signed</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <FolderOpen className="w-3 h-3 mr-1" />
                      Open Folder
                    </Button>
                    <Button size="sm" variant="outline">
                      <Share className="w-3 h-3 mr-1" />
                      Share
                    </Button>
                    <Button size="sm" variant="outline">
                      <Download className="w-3 h-3 mr-1" />
                      Backup
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selected Folder Details */}
          {selectedFolder && (
            <Card className="mt-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Folder Details: {selectedFolder.clientName}</CardTitle>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Document
                    </Button>
                    <Button size="sm" className="bg-blue-600 text-white">
                      <Share className="w-4 h-4 mr-2" />
                      Share with Client
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs defaultValue="documents">
                  <TabsList>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                    <TabsTrigger value="contracts">Contracts</TabsTrigger>
                  </TabsList>

                  <TabsContent value="documents" className="space-y-4">
                    {selectedFolder.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {getFileIcon(doc.fileType)}
                          <div>
                            <h5 className="font-medium">{doc.name}</h5>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>v{doc.version}</span>
                              <span>{doc.size}</span>
                              <span>by {doc.uploadedBy}</span>
                              <span>{new Date(doc.uploadDate).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {doc.isShared && (
                            <Badge variant="outline" className="text-xs">
                              <Share className="w-3 h-3 mr-1" />
                              Shared
                            </Badge>
                          )}
                          <Button size="sm" variant="outline">
                            <Download className="w-3 h-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </TabsContent>

                  <TabsContent value="contracts" className="space-y-4">
                    {selectedFolder.contracts.map((contract) => (
                      <div key={contract.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h5 className="font-medium">{contract.name}</h5>
                          <div className="flex items-center gap-4 mt-1">
                            <Badge className={getContractStatusColor(contract.status)}>
                              {contract.status}
                            </Badge>
                            <span className="text-sm text-gray-600">
                              ₹{contract.value.toLocaleString()}
                            </span>
                            {contract.signedDate && (
                              <span className="text-sm text-gray-600">
                                Signed: {new Date(contract.signedDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Signatories: {contract.signatories.join(', ') || 'None'}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            View
                          </Button>
                          {contract.status === 'Draft' && (
                            <Button size="sm" className="bg-green-600 text-white">
                              Send for Review
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {folderTemplates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Archive className="w-5 h-5" />
                    {template.name}
                  </CardTitle>
                  <CardDescription>
                    Template for {template.eventType} events
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h5 className="font-medium mb-2">Folder Structure ({template.folders.length} folders)</h5>
                    <div className="grid grid-cols-2 gap-1 text-sm">
                      {template.folders.slice(0, 6).map((folder, index) => (
                        <div key={index} className="flex items-center gap-1">
                          <Folder className="w-3 h-3" />
                          {folder}
                        </div>
                      ))}
                      {template.folders.length > 6 && (
                        <div className="text-gray-500 col-span-2">
                          +{template.folders.length - 6} more folders
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Document Templates ({template.documents.length})</h5>
                    <div className="text-sm text-gray-600">
                      {template.documents.slice(0, 3).join(', ')}
                      {template.documents.length > 3 && `, +${template.documents.length - 3} more`}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Automations ({template.automations.length})</h5>
                    <div className="space-y-1">
                      {template.automations.slice(0, 3).map((automation, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          {automation}
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button 
                    onClick={() => generateClientFolder('New Client', template.eventType)}
                    className="w-full bg-purple-600 text-white"
                  >
                    Use This Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="storage" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Storage Integration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-blue-600" />
                      <span>Google Drive</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-2">
                      <Archive className="w-5 h-5 text-purple-600" />
                      <span>Local Database</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-gray-400" />
                      <span>AWS S3</span>
                    </div>
                    <Badge variant="outline">Configure</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Auto-Backup Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Daily Backup</span>
                    <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Version Control</span>
                    <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Sync Across Devices</span>
                    <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Client Access Portal</span>
                    <Badge variant="outline">Configure</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Folder className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">{clientFolders.length}</div>
                <div className="text-sm text-gray-600">Active Folders</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <FileText className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">
                  {clientFolders.reduce((acc, folder) => acc + folder.documents.length, 0)}
                </div>
                <div className="text-sm text-gray-600">Total Documents</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">
                  {clientFolders.reduce((acc, folder) => 
                    acc + folder.contracts.filter(c => c.status === 'Signed').length, 0
                  )}
                </div>
                <div className="text-sm text-gray-600">Signed Contracts</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Cloud className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                <div className="text-2xl font-bold">98.5%</div>
                <div className="text-sm text-gray-600">Sync Success Rate</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}