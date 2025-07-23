import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Upload, Users, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { Lead } from '@shared/schema';

interface ClientPortalProps {
  leadId: string;
  accessToken: string;
}

export function ClientPortal({ leadId, accessToken }: ClientPortalProps) {
  const { data: lead } = useQuery<Lead>({
    queryKey: ['/api/client-lead', leadId],
    queryFn: () => fetch(`/api/client-lead/${leadId}?token=${accessToken}`).then(r => r.json()),
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['/api/client-documents', leadId],
    queryFn: () => fetch(`/api/client-documents/${leadId}?token=${accessToken}`).then(r => r.json()),
  });

  const { data: guests = [] } = useQuery({
    queryKey: ['/api/client-guests', leadId], 
    queryFn: () => fetch(`/api/client-guests/${leadId}?token=${accessToken}`).then(r => r.json()),
  });

  if (!lead) {
    return <div className="p-6">Loading your wedding details...</div>;
  }

  const getStageProgress = (stage: string) => {
    const stages = ['New', 'Call Booked', 'Proposal Sent', 'Follow-Up', 'Won'];
    const currentIndex = stages.indexOf(stage);
    return ((currentIndex + 1) / stages.length) * 100;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome, {lead.clientName}! 
          </h1>
          <p className="text-lg text-gray-600">Your Dream Wedding Planning Portal</p>
          <div className="mt-4">
            <Badge variant="outline" className="text-lg px-4 py-2">
              {lead.eventType} • {lead.eventDate ? new Date(lead.eventDate).toLocaleDateString() : 'Date TBD'}
            </Badge>
          </div>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Planning Progress
            </CardTitle>
            <CardDescription>Track your wedding planning journey</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Current Stage: {lead.currentStage}</span>
                <Badge variant="secondary">{Math.round(getStageProgress(lead.currentStage || ''))}% Complete</Badge>
              </div>
              <Progress value={getStageProgress(lead.currentStage || '')} className="h-3" />
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
                {['New', 'Call Booked', 'Proposal Sent', 'Follow-Up', 'Won'].map((stage, index) => (
                  <div 
                    key={stage} 
                    className={`text-center p-2 rounded ${
                      lead.currentStage === stage ? 'bg-rose-100 text-rose-800' : 'text-gray-500'
                    }`}
                  >
                    {stage}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="guests">Guest List</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Event Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <span className="font-medium">Event Type:</span> {lead.eventType || 'Traditional Indian Wedding'}
                  </div>
                  <div>
                    <span className="font-medium">Date:</span> {lead.eventDate ? new Date(lead.eventDate).toLocaleDateString() : 'To be confirmed'}
                  </div>
                  <div>
                    <span className="font-medium">Budget:</span> ₹{Number(lead.budgetEstimate || 0).toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Planning Team
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-rose-600" />
                      </div>
                      <div>
                        <div className="font-medium">Your Wedding Planner</div>
                        <div className="text-sm text-gray-600">Dedicated to making your day perfect</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Document Center
                </CardTitle>
                <CardDescription>Upload and manage your wedding documents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button className="w-full md:w-auto">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload New Document
                  </Button>
                  
                  {documents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {documents.map((doc: any) => (
                        <div key={doc.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{doc.fileName}</h4>
                            <Badge variant={doc.status === 'approved' ? 'default' : 'secondary'}>
                              {doc.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{doc.documentType}</p>
                          <p className="text-xs text-gray-500">
                            Uploaded {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No documents uploaded yet</p>
                      <p className="text-sm">Upload contracts, outfit photos, or other important files</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="guests" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Guest Management</CardTitle>
                <CardDescription>View and manage your guest list and RSVPs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {guests.length > 0 ? (
                    <div className="space-y-2">
                      {guests.map((guest: any) => (
                        <div key={guest.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium">{guest.name}</div>
                            <div className="text-sm text-gray-600">{guest.email}</div>
                          </div>
                          <Badge variant={guest.rsvpStatus === 'confirmed' ? 'default' : 'secondary'}>
                            {guest.rsvpStatus || 'Pending'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Guest list will appear here once finalized</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="timeline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Wedding Timeline
                </CardTitle>
                <CardDescription>Important milestones and deadlines</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Your personalized timeline will be created after proposal approval</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}