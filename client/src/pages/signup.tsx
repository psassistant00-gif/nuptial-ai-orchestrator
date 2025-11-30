import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/lib/supabaseClient";
import { Mail, Lock, UserPlus, User, AlertCircle } from "lucide-react";

const ALLOWED_EMAILS = [
  'contactpsplweddings@gmail.com',
  'pankhurisharma18@gmail.com',
  'pankhurisharma12@gmail.com',
  'pankhurysharmandco@gmail.com',
  'psassistant00@gmail.com',
  'psncoweddings@gmail.com',
  'salespsplweddings@gmail.com'
];

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<'config' | 'auth' | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setErrorType(null);
    setSuccess(false);

    try {
      // Validate email is in allowlist
      if (!ALLOWED_EMAILS.includes(email.toLowerCase().trim())) {
        setError("This email address is not authorized. Only team members can create accounts.");
        setErrorType('auth');
        setIsLoading(false);
        return;
      }

      // Validate password match
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        setErrorType('auth');
        setIsLoading(false);
        return;
      }

      // Validate password strength
      if (password.length < 6) {
        setError("Password must be at least 6 characters long");
        setErrorType('auth');
        setIsLoading(false);
        return;
      }

      console.log("Attempting signup for:", email);

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: fullName.trim(),
          }
        }
      });

      if (signUpError) {
        console.error("Sign up error:", signUpError);
        
        // Check for specific Supabase configuration errors
        if (signUpError.message.includes('Email signups are disabled') || 
            signUpError.message.includes('Signups not allowed')) {
          setError("Email authentication is not enabled in Supabase. Please enable the Email provider in your Supabase dashboard under Authentication > Providers.");
          setErrorType('config');
        } else if (signUpError.message.includes('already registered')) {
          setError("An account with this email already exists. Please login instead.");
          setErrorType('auth');
        } else {
          setError(signUpError.message);
          setErrorType('auth');
        }
        setIsLoading(false);
        return;
      }

      if (data.user) {
        setSuccess(true);
        console.log("Signup successful");
        
        // Auto-redirect to login after successful signup
        setTimeout(() => {
          window.location.replace('/login');
        }, 2000);
      }
    } catch (err: any) {
      console.error("Signup error:", err);
      setError(err.message || "An unexpected error occurred");
      setErrorType('auth');
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-serif text-gray-800">
              Account Created!
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <p className="text-sm font-medium text-green-800 mb-2">✓ Success</p>
              <p className="text-sm text-green-700">
                Your account has been created successfully. Redirecting to login...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blush-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-serif text-gray-800">
            Create Account
          </CardTitle>
          <CardDescription>Join the Nuptial AI team</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-blue-800 mb-1">🔒 Team Member Registration</p>
            <p className="text-xs text-blue-700">
              Only authorized email addresses can create accounts. Please use your official team email.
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
                        <li>Go to supabase.com/dashboard</li>
                        <li>Select your project</li>
                        <li>Click Authentication → Providers</li>
                        <li>Enable "Email" and disable "Confirm email"</li>
                        <li>Save and try again</li>
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Your name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="pl-9"
                  data-testid="input-fullname"
                />
              </div>
            </div>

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
                  placeholder="Create a password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-9"
                  data-testid="input-password"
                  autoComplete="new-password"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pl-9"
                  data-testid="input-confirm-password"
                  autoComplete="new-password"
                />
              </div>
            </div>
            
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
              data-testid="button-signup"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              {isLoading ? "Creating account..." : "Create Account"}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500 mb-2">
              Already have an account?{" "}
              <a href="/login" className="text-gold-600 hover:underline font-medium">
                Sign in here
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
