import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AuthDebug() {
  const [sessionData, setSessionData] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleCheckAuth = async () => {
    setLoading(true);
    const session = await supabase.auth.getSession();
    const user = await supabase.auth.getUser();
    setSessionData(session);
    setUserData(user);
    setLoading(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    const next = encodeURIComponent('/auth-debug');
    const productionUrl = import.meta.env.VITE_PUBLIC_SITE_URL || window.location.origin;
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${productionUrl}/auth/callback?next=${next}`,
        queryParams: { prompt: 'consent' }
      }
    });
  };

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setSessionData(null);
    setUserData(null);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Auth Debug Page</CardTitle>
          <p className="text-sm text-gray-600">
            URL: {window.location.href}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button onClick={handleCheckAuth} disabled={loading}>
              Check Auth State
            </Button>
            <Button onClick={handleLogin} disabled={loading} variant="default">
              Login with Google
            </Button>
            <Button onClick={handleLogout} disabled={loading} variant="destructive">
              Logout
            </Button>
          </div>

          {sessionData && (
            <div className="mt-4">
              <h3 className="font-semibold mb-2">getSession() Result:</h3>
              <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-auto text-xs">
                {JSON.stringify(sessionData, null, 2)}
              </pre>
            </div>
          )}

          {userData && (
            <div className="mt-4">
              <h3 className="font-semibold mb-2">getUser() Result:</h3>
              <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-auto text-xs">
                {JSON.stringify(userData, null, 2)}
              </pre>
            </div>
          )}

          <div className="mt-4 p-4 bg-blue-50 rounded">
            <h3 className="font-semibold mb-2">Environment:</h3>
            <ul className="text-sm space-y-1">
              <li>Origin: {window.location.origin}</li>
              <li>VITE_SUPABASE_URL: {import.meta.env.VITE_SUPABASE_URL ? 'present' : 'MISSING'}</li>
              <li>VITE_SUPABASE_ANON_KEY: {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'present' : 'MISSING'}</li>
              <li>Redirect URI: {(import.meta.env.VITE_PUBLIC_SITE_URL || window.location.origin) + '/auth/callback'}</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
