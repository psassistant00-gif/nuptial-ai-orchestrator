import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabaseClient";
import { checkEnv, EnvStatus } from "@/lib/envCheck";
import { Chrome } from "lucide-react";

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [envStatus, setEnvStatus] = useState<EnvStatus | null>(null);
  
  // Check environment and existing session
  useEffect(() => {
    const env = checkEnv();
    setEnvStatus(env);
    
    console.debug("[login] Checking for existing session...");
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) {
        console.debug("[login] Session error, clearing:", sessionError);
        supabase.auth.signOut();
      } else if (!data.session) {
        console.debug("[login] No session found - ready for login");
      } else {
        console.debug("[login] Valid session exists, redirecting to dashboard");
        window.location.replace('/dashboard');
      }
    });
  }, []);
  
  console.debug("[login] Page loaded");
  console.debug("[login] Current URL:", window.location.href);
  console.debug("[login] Supabase client initialized:", !!supabase);

  const handleGoogleSignIn = async () => {
    console.debug("[login] Starting Google OAuth...");
    setIsLoading(true);
    setError(null);
    
    try {
      // Check if already logged in
      const { data: existingSession } = await supabase.auth.getSession();
      if (existingSession?.session) {
        console.debug("[login] Already have session, redirecting to dashboard");
        window.location.replace('/dashboard');
        return;
      }

      const next = encodeURIComponent('/dashboard');
      // CRITICAL: Always use production URL for OAuth, not window.location.origin
      const productionUrl = 'https://destination-wedding-crm-pankhurisharma1.replit.app';
      const redirectTo = `${productionUrl}/auth/callback?next=${next}`;
      console.debug("[login] OAuth redirect URL:", redirectTo);
      
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectTo,
          queryParams: {
            prompt: 'consent',
          }
        }
      });

      if (oauthError) {
        console.error("[login] OAuth initiation error:", oauthError);
        setError(`OAuth error: ${oauthError.message}`);
        setIsLoading(false);
        return;
      }
      
      console.debug("[login] OAuth initiated, redirecting to Google...");
      // The browser will redirect to Google, so we won't reach here
      
    } catch (err: any) {
      console.error("[login] Unexpected error:", err);
      setError(`Unexpected error: ${err.message}`);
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
          {envStatus && envStatus.missing.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
              <p className="text-sm font-medium text-orange-800 mb-1">⚠️ Configuration Issue</p>
              <p className="text-xs text-orange-700">
                Missing environment variables: {envStatus.missing.join(', ')}
              </p>
            </div>
          )}
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-blue-800 mb-2">🔒 Secure Access</p>
            <p className="text-xs text-blue-700">
              Sign in with your Google account. Only authorized email addresses can access this system.
            </p>
            {envStatus && (
              <p className="text-xs text-blue-600 mt-2">
                Redirect: {envStatus.redirectUri}
              </p>
            )}
          </div>
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm font-medium text-red-800 mb-1">Error</p>
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}
          
          <Button
            onClick={handleGoogleSignIn}
            className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300"
            disabled={isLoading}
            data-testid="button-google-signin"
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
