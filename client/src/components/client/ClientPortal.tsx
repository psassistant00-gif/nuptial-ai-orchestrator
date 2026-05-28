// @ts-nocheck
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Calendar, FileText, MessageCircle, CheckCircle, Clock, Upload } from 'lucide-react';

interface ClientPortalProps {
  leadId: string;
  accessToken: string;
}

export function ClientPortal({ leadId, accessToken }: ClientPortalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'timeline' | 'messages'>('overview');

  // Fetch lead data for the client portal
  const { data: lead } = useQuery({
    queryKey: ['/api/leads', leadId],
    enabled: !!leadId,
  });

  const { data: pnlEntries = [] } = useQuery({
    queryKey: ['/api/pnl-entries'],
  });

  // Mock client portal data
  const mockDocuments = [
    { id: 1, name: 'Guest List Template', type: 'Excel', status: 'completed', uploadedAt: '2024-01-15' },
    { id: 2, name: 'Venue Contract', type: 'PDF', status: 'pending', uploadedAt: null },
    { id: 3, name: 'Catering Preferences', type: 'Word', status: 'completed', uploadedAt: '2024-01-18' },
  ];

  const mockTimeline = [
    { date: '2024-01-10', event: 'Initial Consultation', status: 'completed' },
    { date: '2024-01-20', event: 'Venue Selection', status: 'in-progress' },
    { date: '2024-02-01', event: 'Vendor Coordination', status: 'upcoming' },
    { date: '2024-02-15', event: 'Final Planning', status: 'upcoming' },
  ];

  const mockMessages = [
    { id: 1, from: 'Meera Kapoor', message: 'I\'ve sent the updated guest list for your review.', timestamp: '2024-01-18 10:30 AM', type: 'received' },
    { id: 2, from: 'You', message: 'Perfect! Can we also discuss the catering menu options?', timestamp: '2024-01-18 11:15 AM', type: 'sent' },
    { id: 3, from: 'Meera Kapoor', message: 'Absolutely! I\'ll prepare 3 different menu options and send them today.', timestamp: '2024-01-18 02:20 PM', type: 'received' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-orange-100 text-orange-800';
      case 'upcoming': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressPercentage = () => {
    if (!lead) return 0;
    const stages = ['New', 'Call Booked', 'Proposal Sent', 'Follow-Up', 'Won'];
    const currentIndex = stages.indexOf(lead.currentStage);
    return currentIndex >= 0 ? ((currentIndex + 1) / stages.length) * 100 : 0;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <Card className="bg-gradient-to-r from-rose-50 to-pink-50 border-rose-200">
        <CardHeader>
          <CardTitle className="text-2xl text-rose-900">
            Welcome to Your Wedding Portal, {lead?.clientName || 'Client'}!
          </CardTitle>
          <CardDescription className="text-rose-700">
            Track your luxury destination wedding planning progress
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Wedding Date: {lead?.weddingDate || 'TBD'}</p>
              <p className="text-sm text-gray-600">Venue: {lead?.venue || 'Selection in progress'}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-rose-900">Planning Progress</p>
              <Progress value={getProgressPercentage()} className="w-32 mt-2" />
              <p className="text-xs text-gray-600 mt-1">{Math.round(getProgressPercentage())}% Complete</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: Calendar },
          { id: 'documents', label: 'Documents', icon: FileText },
          { id: 'timeline', label: 'Timeline', icon: Clock },
          { id: 'messages', label: 'Messages', icon: MessageCircle },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-rose-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Wedding Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Guest Count:</span>
                <span className="font-medium">{lead?.guestCount || 'TBD'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Budget:</span>
                <span className="font-medium">₹{lead?.budgetEstimate?.toLocaleString() || 'TBD'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Assigned Planner:</span>
                <span className="font-medium">{lead?.assignedPlanner || 'TBD'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Current Stage:</span>
                <Badge className="bg-blue-100 text-blue-800">{lead?.currentStage || 'New'}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Upload Documents
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <MessageCircle className="w-4 h-4 mr-2" />
                Message Planner
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Meeting
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'documents' && (
        <Card>
          <CardHeader>
            <CardTitle>Document Management</CardTitle>
            <CardDescription>Upload and manage your wedding documents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="font-medium">{doc.name}</p>
                      <p className="text-sm text-gray-500">{doc.type} • {doc.uploadedAt || 'Not uploaded'}</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(doc.status)}>
                    {doc.status === 'completed' ? 'Uploaded' : 'Pending'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'timeline' && (
        <Card>
          <CardHeader>
            <CardTitle>Wedding Planning Timeline</CardTitle>
            <CardDescription>Track your wedding planning milestones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockTimeline.map((item, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${
                    item.status === 'completed' ? 'bg-green-500' :
                    item.status === 'in-progress' ? 'bg-blue-500' : 'bg-gray-300'
                  }`} />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <p className="font-medium">{item.event}</p>
                      <Badge className={getStatusColor(item.status)}>
                        {item.status.replace('-', ' ')}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'messages' && (
        <Card>
          <CardHeader>
            <CardTitle>Messages with Your Planner</CardTitle>
            <CardDescription>Communicate directly with your wedding planner</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {mockMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.type === 'sent' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.type === 'sent'
                        ? 'bg-rose-100 text-rose-900'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm font-medium mb-1">{msg.from}</p>
                    <p className="text-sm">{msg.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{msg.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}