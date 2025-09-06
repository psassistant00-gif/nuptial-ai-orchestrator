import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [log, setLog] = useState<string[]>(["Starting auth callback..."]);
  
  const pushLog = (m: string) => {
    console.log(m);
    setLog((x) => [...x, m]);
  };

  useEffect(() => {
    (async () => {
      try {
        const url = new URL(window.location.href);

        // --- CASE A: New Supabase PKCE flow: ?code=... on the URL ---
        const code = url.searchParams.get("code");
        if (code) {
          pushLog("Found ?code=... → exchanging for session");
          pushLog(`Full URL: ${window.location.href}`);
          pushLog(`Code parameter: ${code}`);
          
          const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);
          if (error) {
            pushLog(`exchangeCodeForSession error: ${error.message}`);
            pushLog(`Error details: ${JSON.stringify(error)}`);
          } else {
            pushLog("Session created via code exchange.");
            pushLog(`Session data: ${JSON.stringify(data?.session?.user?.email || 'no user')}`);
          }
        }

        // --- CASE B: Old implicit flow: #access_token=...&refresh_token=... ---
        if (window.location.hash.includes("access_token")) {
          pushLog("Found #access_token → extracting tokens and setting session");
          const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
          const access_token = hash.get("access_token") || "";
          const refresh_token = hash.get("refresh_token") || "";

          if (access_token && refresh_token) {
            const { error } = await supabase.auth.setSession({ access_token, refresh_token });
            if (error) pushLog(`setSession error: ${error.message}`);
            else pushLog("Session set via hash tokens.");
          } else {
            pushLog("Hash present but tokens missing.");
          }
        }

        // --- Retry until session exists (handles slow network / cookie writes) ---
        let session = null;
        for (let i = 0; i < 8; i++) {
          const { data } = await supabase.auth.getSession();
          session = data.session;
          if (session) break;
          pushLog(`No session yet (try ${i + 1}) → waiting 400ms`);
          await wait(400);
        }

        // --- Clean URL (remove ?code or #hash) ---
        const cleanUrl = `${url.origin}${url.pathname}`;
        window.history.replaceState({}, "", cleanUrl);

        if (session) {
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
          
          if (!allowedEmails.includes(session.user.email || '')) {
            pushLog(`❌ Email ${session.user.email} not authorized`);
            toast({
              title: "Access denied",
              description: `Your email ${session.user.email} is not authorized`,
              variant: "destructive",
            });
            await supabase.auth.signOut();
            setLocation("/login");
            return;
          }

          pushLog("✅ Session ready → redirecting to dashboard");
          toast({
            title: "Welcome!",
            description: `Signed in as ${session.user.email}`,
          });
          setLocation("/dashboard");
        } else {
          pushLog("❌ Still no session → sending back to login");
          toast({
            title: "Authentication incomplete", 
            description: "Please try signing in again",
            variant: "destructive",
          });
          setLocation("/login");
        }
      } catch (e: any) {
        pushLog(`Fatal error: ${e?.message || e}`);
        toast({
          title: "Authentication error",
          description: "Something went wrong during sign-in",
          variant: "destructive",
        });
        setLocation("/login");
      }
    })();
  }, [setLocation, toast]);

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