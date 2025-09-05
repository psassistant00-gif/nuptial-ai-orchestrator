import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Chrome } from "lucide-react";

export default function Login() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { signInWithGoogle, user } = useAuth();
  
  // Debug: Log auth state
  console.log("Login page - User:", user, "Loading:", isLoading);

  // Check current URL for OAuth fragments
  const urlHash = window.location.hash;
  const searchParams = new URLSearchParams(window.location.search);
  
  console.log("Login page URL hash:", urlHash);
  console.log("Login page search params:", Object.fromEntries(searchParams.entries()));
  
  // If we have OAuth tokens in URL, redirect to callback
  if (urlHash.includes('access_token') || searchParams.get('code')) {
    console.log("OAuth tokens detected, redirecting to callback");
    setLocation("/auth/callback");
    return null;
  }

  // Redirect if already authenticated
  if (user) {
    setLocation("/dashboard");
    return null;
  }

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    
    try {
      await signInWithGoogle();
      
      toast({
        title: "Redirecting to Google", 
        description: "Please complete the sign-in process",
      });
      
    } catch (error) {
      console.error("Google sign-in error:", error);
      toast({
        title: "Sign-in failed",
        description: "Unable to connect to Google. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blush-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-serif text-gray-800">
            Nuptial AI
          </CardTitle>
          <p className="text-gray-600">Orchestrator</p>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-blue-800 mb-2">🔒 Secure Access</p>
            <p className="text-xs text-blue-700">
              Sign in with your Google account. Only authorized email addresses can access this system.
            </p>
          </div>
          
          <Button
            onClick={handleGoogleSignIn}
            className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
            disabled={isLoading}
          >
            <Chrome className="w-4 h-4 mr-3" />
            {isLoading ? "Connecting..." : "Continue with Google"}
          </Button>
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Powered by secure OAuth authentication
            </p>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
