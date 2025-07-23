import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearch } from 'wouter';
import { ClientPortal } from '@/components/client/ClientPortal';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Heart, Lock, Mail } from 'lucide-react';
import { useState } from 'react';

export default function ClientPortalPage() {
  const search = useSearch();
  const urlParams = new URLSearchParams(search);
  const leadId = urlParams.get('lead');
  const token = urlParams.get('token');
  
  const [emailInput, setEmailInput] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [isRequesting, setIsRequesting] = useState(false);

  // If we have both leadId and token, show the portal
  if (leadId && token) {
    return <ClientPortal leadId={leadId} accessToken={token} />;
  }

  const handleRequestAccess = async () => {
    setIsRequesting(true);
    try {
      const response = await fetch('/api/client-access/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput }),
      });
      
      if (response.ok) {
        alert('Access link sent to your email!');
      } else {
        alert('Email not found. Please contact your wedding planner.');
      }
    } catch (error) {
      alert('Something went wrong. Please try again.');
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-rose-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Wedding Client Portal
          </h1>
          <p className="text-gray-600">
            Access your personalized wedding planning dashboard
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Secure Access
            </CardTitle>
            <CardDescription>
              Enter your email to receive a secure access link
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address</label>
              <Input
                type="email"
                placeholder="your.email@example.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full"
              />
            </div>

            <Button 
              onClick={handleRequestAccess}
              disabled={!emailInput || isRequesting}
              className="w-full"
            >
              <Mail className="w-4 h-4 mr-2" />
              {isRequesting ? 'Sending...' : 'Send Access Link'}
            </Button>

            <Alert>
              <Lock className="h-4 w-4" />
              <AlertDescription>
                Only registered wedding clients can access this portal. 
                If you're having trouble, contact your wedding planner.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-sm text-gray-500">
          <p>Powered by Nuptial AI Orchestrator</p>
          <p>Your dream wedding, perfectly planned</p>
        </div>
      </div>
    </div>
  );
}