import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/lib/supabaseClient";
import { Mail, Lock, LogIn } from "lucide-react";

const ALLOWED_EMAILS = [
  'contactpsplweddings@gmail.com',
  'pankhurisharma18@gmail.com',
  'pankhurisharma12@gmail.com',
  'pankhurysharmandco@gmail.com',
  'psassistant00@gmail.com',
  'psncoweddings@gmail.com',
  'salespsplweddings@gmail.com'
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Check for existing session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        window.location.replace('/dashboard');
      }
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Check if email is in allowlist
      if (!ALLOWED_EMAILS.includes(email.toLowerCase().trim())) {
        setError("This email address is not authorized. Please contact your administrator.");
        setIsLoading(false);
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (signInError) {
        console.error("Sign in error:", signInError);
        setError(signInError.message);
        setIsLoading(false);
        return;
      }

      if (data.session) {
        console.log("Login successful, redirecting to dashboard");
        window.location.replace('/dashboard');
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "An unexpected error occurred");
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
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm font-medium text-red-800 mb-1">Error</p>
              <p className="text-xs text-red-700">{error}</p>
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
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500 mb-2">
              Don't have an account?{" "}
              <a href="/signup" className="text-gold-600 hover:underline">
                Sign up here
              </a>
            </p>
            <p className="text-xs text-gray-400">
              Powered by secure email authentication
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
