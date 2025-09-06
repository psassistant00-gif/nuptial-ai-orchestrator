import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [log, setLog] = useState<string[]>(["🔍 Auth callback starting..."]);
  
  const pushLog = (m: string) => {
    console.log(m);
    setLog((x) => [...x, m]);
  };

  const url = useMemo(() => new URL(window.location.href), []);
  const qs = useMemo(() => new URLSearchParams(url.search), [url]);
  const hash = useMemo(() => new URLSearchParams(url.hash.replace(/^#/, "")), [url]);

  const goDashboard = () => {
    // Clean URL then redirect
    window.history.replaceState({}, "", "/auth/callback");
    setLocation("/dashboard");
  };

  useEffect(() => {
    (async () => {
      try {
        // Check email allow-list
        const allowedEmails = [
          'pankhurysharmandco@gmail.com', 
          'psassistant00@gmail.com',
          'psncoweddings@gmail.com',
          'salespsplweddings@gmail.com',
          'contactpsplwedding@gmail.com',
          'infopsplweddings@gmail.com',
          'pankurysharma-ndco@gmail.com',
          'pankhurisharma18@gmail.com',
          'pankhurisharma.pspl@gmail.com',
          'pankhurisharma1@gmail.com'
        ];

        // 1) Authorization code flow (PKCE)
        const code = qs.get("code");
        if (code) {
          pushLog("Found ?code=... → exchangeCodeForSession");
          pushLog(`Code: ${code.substring(0, 20)}...`);
          
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            pushLog(`❌ exchangeCodeForSession error: ${error.message}`);
            throw error;
          }
          
          pushLog(`✅ Session created for: ${data.user?.email ?? 'unknown'}`);
          
          // Check authorization
          if (!allowedEmails.includes(data.user?.email || '')) {
            pushLog(`❌ Email ${data.user?.email} not authorized`);
            toast({
              title: "Access denied",
              description: `Your email ${data.user?.email} is not authorized`,
              variant: "destructive",
            });
            await supabase.auth.signOut();
            setLocation("/login");
            return;
          }

          pushLog("✅ Email authorized → redirecting to dashboard");
          toast({
            title: "Welcome!",
            description: `Signed in as ${data.user?.email}`,
          });
          return goDashboard();
        }

        // 2) Hash-token fallback (implicit flow)
        const access_token = hash.get("access_token");
        const refresh_token = hash.get("refresh_token");
        if (access_token && refresh_token) {
          pushLog("Found tokens in hash → setSession");
          
          const { data, error } = await supabase.auth.setSession({ 
            access_token, 
            refresh_token 
          });
          if (error) {
            pushLog(`❌ setSession error: ${error.message}`);
            throw error;
          }
          
          pushLog(`✅ Session created for: ${data.user?.email ?? 'unknown'}`);
          
          // Check authorization
          if (!allowedEmails.includes(data.user?.email || '')) {
            pushLog(`❌ Email ${data.user?.email} not authorized`);
            toast({
              title: "Access denied",
              description: `Your email ${data.user?.email} is not authorized`,
              variant: "destructive",
            });
            await supabase.auth.signOut();
            setLocation("/login");
            return;
          }

          pushLog("✅ Email authorized → redirecting to dashboard");
          toast({
            title: "Welcome!",
            description: `Signed in as ${data.user?.email}`,
          });
          return goDashboard();
        }

        // 3) Already have a session?
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          pushLog("✅ Existing session found → redirecting to dashboard");
          return goDashboard();
        }

        // 4) Nothing → back to login
        pushLog("⚠️ No session or tokens found → redirecting to login");
        toast({
          title: "Authentication incomplete",
          description: "Please try signing in again",
          variant: "destructive",
        });
        setLocation("/login");

      } catch (e: any) {
        console.error("Auth callback error:", e);
        pushLog(`❌ Fatal error: ${e?.message || String(e)}`);
        toast({
          title: "Authentication error",
          description: "Something went wrong during sign-in",
          variant: "destructive",
        });
        setTimeout(() => setLocation("/login"), 800);
      }
    })();
  }, [setLocation, toast, qs, hash]);

  return (
    <div className="flex min-h-screen items-center justify-center p-6 bg-blush-50">
      <div className="max-w-md w-full rounded-2xl shadow-lg bg-white p-6">
        <h1 className="text-xl font-semibold mb-2 text-gray-900">Connecting...</h1>
        <p className="text-sm text-gray-600 mb-4">
          Processing your sign-in. This usually takes a second.
        </p>
        <pre className="text-xs whitespace-pre-wrap bg-gray-50 p-3 rounded border max-h-48 overflow-y-auto">
          {log.join("\n")}
        </pre>
      </div>
    </div>
  );
}