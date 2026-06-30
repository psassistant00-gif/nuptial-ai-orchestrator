import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import { getAccessProfile, startPreviewSession } from "@/lib/auth";
import { Mail, Lock, LogIn, AlertCircle } from "lucide-react";

const localPreviewEnabled = import.meta.env.VITE_LOCAL_PREVIEW_AUTH === 'true';

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<'config' | 'auth' | null>(null);
  
  // Check for existing session
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError("Supabase keys are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment, then rebuild/restart.");
      setErrorType('config');
      return;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const profile = await getAccessProfile(data.session);
        if (profile) {
          window.location.replace('/workspace');
          return;
        }
        await supabase.auth.signOut();
        setError("Your session could not be authorized. Please sign in again or ask an administrator to check ALLOWED_EMAILS and ADMIN_EMAILS.");
        setErrorType('auth');
      }
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setErrorType(null);

    try {
      if (!isSupabaseConfigured) {
        setError("Supabase keys are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment, then rebuild/restart.");
        setErrorType('config');
        setIsLoading(false);
        return;
      }

      console.log("Attempting login for:", email);
      
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (signInError) {
        console.error("Sign in error:", signInError);
        
        // Check for specific Supabase configuration errors
        if (signInError.message.includes('Email signups are disabled') || 
            signInError.message.includes('Signups not allowed')) {
          setError("Email authentication is not enabled in Supabase. Please enable the Email provider in your Supabase dashboard under Authentication > Providers.");
          setErrorType('config');
        } else if (signInError.message.includes('Invalid login credentials')) {
          setError("Invalid email or password. If you haven't created an account yet, please sign up first.");
          setErrorType('auth');
        } else if (signInError.message.includes('Email not confirmed')) {
          setError("Please check your email and confirm your account before logging in.");
          setErrorType('auth');
        } else {
          setError(signInError.message);
          setErrorType('auth');
        }
        setIsLoading(false);
        return;
      }

      if (data.session) {
        const profile = await getAccessProfile(data.session);
        if (!profile) {
          await supabase.auth.signOut();
          setError("Login succeeded, but your email is not on the access allow-list. Ask an administrator to add your email to ALLOWED_EMAILS on the server.");
          setErrorType('auth');
          setIsLoading(false);
          return;
        }

        console.log("Login successful, redirecting to workspace");
        window.location.replace('/workspace');
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "An unexpected error occurred");
      setErrorType('auth');
      setIsLoading(false);
    }
  };

  const handlePreviewLogin = () => {
    if (!localPreviewEnabled) return;
    startPreviewSession();
    window.location.replace('/workspace');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blush-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-serif text-gray-800">
            PSPL
          </CardTitle>
          <CardDescription>Orchestrator</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-blue-800 mb-1">🔒 Secure Access</p>
            <p className="text-xs text-blue-700">
              Sign in with your authorized email address. Only team members can access this system.
            </p>
          </div>
          
          {error && (
            <div className={`rounded-lg p-4 mb-4 ${errorType === 'config' ? 'bg-orange-50 border border-orange-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-start gap-2">
                <AlertCircle className={`h-5 w-5 mt-0.5 ${errorType === 'config' ? 'text-orange-600' : 'text-red-600'}`} />
                <div>
                  <p className={`text-sm font-medium mb-1 ${errorType === 'config' ? 'text-orange-800' : 'text-red-800'}`}>
                    {errorType === 'config' ? 'Configuration Required' : 'Error'}
                  </p>
                  <p className={`text-xs ${errorType === 'config' ? 'text-orange-700' : 'text-red-700'}`}>{error}</p>
                  {errorType === 'config' && (
                    <div className="mt-3 p-2 bg-orange-100 rounded text-xs text-orange-800">
                      <strong>To fix:</strong>
                      <ol className="list-decimal ml-4 mt-1 space-y-1">
                        <li>Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the root .env file</li>
                        <li>Run npm run build again</li>
                        <li>Restart the local server</li>
                        <li>Hard refresh this page or open a fresh browser tab</li>
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-9"
                  data-testid="input-email"
                  autoComplete="email"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-9"
                  data-testid="input-password"
                  autoComplete="current-password"
                />
              </div>
            </div>
            
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
              data-testid="button-login"
            >
              <LogIn className="w-4 h-4 mr-2" />
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {localPreviewEnabled && !isSupabaseConfigured && (
            <Button
              type="button"
              variant="outline"
              className="w-full mt-3"
              onClick={handlePreviewLogin}
            >
              Continue in Preview Mode
            </Button>
          )}
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500 mb-2">
              New team member?{" "}
              <a href="/signup" className="text-blue-600 hover:underline font-medium">
                Create your account
              </a>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Powered by secure email authentication
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
