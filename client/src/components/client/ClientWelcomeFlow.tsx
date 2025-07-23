import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Heart, CheckCircle, Upload, Calendar, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ClientWelcomeFlowProps {
  onContinue: () => void;
}

export default function ClientWelcomeFlow({ onContinue }: ClientWelcomeFlowProps) {
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleOTPSubmit = async () => {
    setLoading(true);
    
    // Simulate OTP verification
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (otp === '123456') {
      setStep(1);
      toast({
        title: "Access Granted!",
        description: "Welcome to your luxury wedding portal",
      });
    } else {
      toast({
        title: "Invalid OTP",
        description: "Please check your code and try again",
        variant: "destructive"
      });
    }
    setLoading(false);
  };

  if (step === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl border-0">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
              Wedding Portal Access
            </CardTitle>
            <CardDescription className="text-gray-600 mt-2">
              Enter your secure access code to view your wedding details
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Access Code (OTP)</label>
              <Input
                type="text"
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="text-center text-lg tracking-widest font-mono"
                maxLength={6}
              />
              <p className="text-xs text-gray-500 text-center">
                Check your email or SMS for the access code
              </p>
            </div>
            
            <Button 
              onClick={handleOTPSubmit}
              disabled={otp.length !== 6 || loading}
              className="w-full bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700"
            >
              {loading ? "Verifying..." : "Access Portal"}
            </Button>
            
            <div className="text-center pt-4">
              <p className="text-xs text-gray-500">
                Need help? Contact your wedding planner
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Welcome Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-20 h-20 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full flex items-center justify-center mb-4">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent mb-2">
            💫 Welcome to Your Wedding Portal
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Your personalized luxury wedding planning dashboard is ready. Track your events, 
            manage documents, and stay connected with your planning team.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Event Timeline</h3>
              <p className="text-sm text-gray-600">
                View your complete wedding schedule and important dates
              </p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Document Upload</h3>
              <p className="text-sm text-gray-600">
                Share outfit photos, decoration ideas, and important documents
              </p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Guest Management</h3>
              <p className="text-sm text-gray-600">
                Manage RSVPs, dietary preferences, and guest communications
              </p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Progress Tracking</h3>
              <p className="text-sm text-gray-600">
                Monitor planning progress and upcoming milestones
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Get started with these essential tasks for your wedding planning
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Badge variant="outline" className="text-xs">TODO</Badge>
                <span className="text-sm">Upload outfit preferences</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Badge variant="outline" className="text-xs">TODO</Badge>
                <span className="text-sm">Confirm guest list</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Badge variant="outline" className="text-xs">TODO</Badge>
                <span className="text-sm">Review event timeline</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Welcome Message */}
        <Card className="bg-gradient-to-r from-rose-500 to-pink-600 text-white">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-2">Ready to Begin Your Journey?</h3>
              <p className="text-rose-100 mb-6">
                Your dedicated planning team is here to make your dream wedding a reality. 
                Let's create something magical together!
              </p>
              <Button 
                onClick={onContinue}
                variant="secondary"
                size="lg"
                className="bg-white text-rose-600 hover:bg-rose-50"
              >
                Enter Your Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Support Contact */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>
            Need assistance? Contact your planner or email{' '}
            <a href="mailto:support@nuptialaiorchestrator.com" className="text-rose-600 hover:underline">
              support@nuptialaiorchestrator.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}