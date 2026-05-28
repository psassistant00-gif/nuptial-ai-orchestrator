// @ts-nocheck
import React, { useState } from 'react';
import ClientWelcomeFlow from '@/components/client/ClientWelcomeFlow';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Calendar, Users, MessageCircle, CheckCircle, Heart, Clock, Camera } from 'lucide-react';

export default function ClientPortalPage() {
  const [showWelcome, setShowWelcome] = useState(true);

  if (showWelcome) {
    return (
      <ClientWelcomeFlow 
        onContinue={() => setShowWelcome(false)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Your Wedding Portal</h1>
                <p className="text-sm text-gray-600">Bhavya & Chaitanya • December 15, 2025</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-green-600 border-green-600">
                <CheckCircle className="w-3 h-3 mr-1" />
                Active Planning
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-rose-600">89%</p>
                  <p className="text-sm text-gray-600">Planning Complete</p>
                </div>
                <CheckCircle className="w-8 h-8 text-rose-600" />
              </div>
              <Progress value={89} className="mt-3" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-blue-600">127</p>
                  <p className="text-sm text-gray-600">Days to Go</p>
                </div>
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600">286/350</p>
                  <p className="text-sm text-gray-600">RSVPs Received</p>
                </div>
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-purple-600">12</p>
                  <p className="text-sm text-gray-600">Documents Uploaded</p>
                </div>
                <Upload className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="timeline" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="guests">Guests</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Wedding Timeline
                </CardTitle>
                <CardDescription>
                  Your complete 2-day celebration schedule
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Day 1 */}
                  <div className="border-l-4 border-rose-500 pl-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-rose-500">Day 1</Badge>
                      <span className="font-semibold">December 14, 2025</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          <div>
                            <p className="font-medium">Haldi Ceremony</p>
                            <p className="text-sm text-gray-600">10:00 AM - 12:00 PM</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-yellow-600">Confirmed</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <div>
                            <p className="font-medium">Mehendi Ceremony</p>
                            <p className="text-sm text-gray-600">3:00 PM - 6:00 PM</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-purple-600">Confirmed</Badge>
                      </div>
                    </div>
                  </div>

                  {/* Day 2 */}
                  <div className="border-l-4 border-pink-500 pl-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-pink-500">Day 2</Badge>
                      <span className="font-semibold">December 15, 2025</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                          <div>
                            <p className="font-medium">Sangeet Night</p>
                            <p className="text-sm text-gray-600">7:00 PM - 11:00 PM</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-orange-600">Confirmed</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-rose-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
                          <div>
                            <p className="font-medium">Wedding Ceremony</p>
                            <p className="text-sm text-gray-600">6:00 AM - 12:00 PM</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-rose-600">Confirmed</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Document Center
                </CardTitle>
                <CardDescription>
                  Upload and manage your wedding documents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-rose-500 transition-colors cursor-pointer">
                    <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">Outfit Photos</p>
                    <p className="text-xs text-gray-500">Upload your ceremony outfits</p>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-rose-500 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">Decoration Ideas</p>
                    <p className="text-xs text-gray-500">Share inspiration images</p>
                  </div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-rose-500 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">Important Documents</p>
                    <p className="text-xs text-gray-500">Contracts, permits, etc.</p>
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="font-medium text-gray-900 mb-3">Recent Uploads</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-rose-100 rounded flex items-center justify-center">
                          <Camera className="w-4 h-4 text-rose-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Bridal_Lehenga_Final.jpg</p>
                          <p className="text-xs text-gray-500">Uploaded 2 days ago</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-green-600">Approved</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center">
                          <Upload className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Decoration_Theme.pdf</p>
                          <p className="text-xs text-gray-500">Uploaded 1 week ago</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-green-600">Approved</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="guests" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Guest Management
                </CardTitle>
                <CardDescription>
                  Track RSVPs and manage guest information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">286</div>
                    <div className="text-sm text-gray-600">Confirmed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-yellow-600">45</div>
                    <div className="text-sm text-gray-600">Pending</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-red-600">19</div>
                    <div className="text-sm text-gray-600">Declined</div>
                  </div>
                </div>

                <div className="border rounded-lg">
                  <div className="p-4 border-b bg-gray-50">
                    <h4 className="font-medium">Recent RSVP Updates</h4>
                  </div>
                  <div className="divide-y">
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium">Rajesh & Sunita Patel</p>
                        <p className="text-sm text-gray-600">Family of 4 • Vegetarian</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800">Confirmed</Badge>
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium">Amit & Priya Sharma</p>
                        <p className="text-sm text-gray-600">Family of 2 • No restrictions</p>
                      </div>
                      <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gallery" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  Wedding Gallery
                </CardTitle>
                <CardDescription>
                  Your wedding moments and planning photos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Camera className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Gallery Coming Soon</h3>
                  <p className="text-gray-600 mb-4">
                    Your wedding photos and videos will appear here after your events
                  </p>
                  <Button variant="outline">
                    Upload Preview Photos
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Messages
                </CardTitle>
                <CardDescription>
                  Communication with your planning team
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-rose-600">PS</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">Priya Sharma</span>
                          <span className="text-xs text-gray-500">Wedding Planner</span>
                          <span className="text-xs text-gray-400">2 hours ago</span>
                        </div>
                        <p className="text-sm text-gray-700">
                          Hi Bhavya! The venue decorations are looking absolutely stunning. 
                          I've uploaded some preview photos to your gallery. Let me know if you'd like any adjustments!
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">RC</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">Royal Caterers</span>
                          <span className="text-xs text-gray-500">Vendor</span>
                          <span className="text-xs text-gray-400">1 day ago</span>
                        </div>
                        <p className="text-sm text-gray-700">
                          The final menu has been confirmed. We'll have the tasting session this weekend. 
                          Looking forward to creating a memorable dining experience for your special day!
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-600">BP</span>
                    </div>
                    <div className="flex-1">
                      <textarea 
                        placeholder="Type your message..."
                        className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                        rows={3}
                      />
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-xs text-gray-500">
                          Your planner will be notified instantly
                        </span>
                        <Button size="sm" className="bg-rose-500 hover:bg-rose-600">
                          Send Message
                        </Button>
                      </div>
                    </div>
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