import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabaseClient";

export default function AuthCallbackDebug() {
  const [logs, setLogs] = useState<string[]>([]);
  const [, setLocation] = useLocation();

  function log(msg: string) {
    console.log(msg);
    setLogs((prev) => [...prev, msg]);
  }

  useEffect(() => {
    async function handleAuth() {
      try {
        log("🔍 Starting auth callback handler...");
        
        const url = window.location.href;
        log("📍 Current URL: " + url);
        log("🔗 URL hash: " + window.location.hash);
        log("🔍 URL search: " + window.location.search);

        // Case 1: PKCE flow with `?code=...`
        if (url.includes("code=")) {
          log("✅ Found `code` in URL → exchanging for session...");
          const { data, error } = await supabase.auth.exchangeCodeForSession(url);
          if (error) {
            log("❌ exchangeCodeForSession error: " + error.message);
            log("❌ Error details: " + JSON.stringify(error));
          } else {
            log("✅ Session created via code exchange");
            log("👤 User: " + JSON.stringify(data.session?.user?.email));
          }
        }

        // Case 2: Hash fragment with tokens
        if (url.includes("access_token")) {
          log("✅ Found access_token in URL hash → setting session manually...");
          const params = new URLSearchParams(url.split("#")[1]);
          const access_token = params.get("access_token");
          const refresh_token = params.get("refresh_token");
          
          log("🔑 Access token present: " + (access_token ? "YES" : "NO"));
          log("🔄 Refresh token present: " + (refresh_token ? "YES" : "NO"));
          
          if (access_token && refresh_token) {
            const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
            if (error) {
              log("❌ setSession error: " + error.message);
              log("❌ Error details: " + JSON.stringify(error));
            } else {
              log("✅ Session set via hash tokens");
              log("👤 User: " + JSON.stringify(data.session?.user?.email));
            }
          } else {
            log("❌ Missing access_token or refresh_token in hash");
          }
        }

        // Check if neither flow was detected
        if (!url.includes("code=") && !url.includes("access_token")) {
          log("⚠️ No OAuth tokens detected in URL");
        }

        // Wait a moment for any async session processing
        log("⏳ Waiting 1 second for session processing...");
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Try fetching session with retries
        log("🔄 Checking session with retries...");
        let session = null;
        for (let attempt = 1; attempt <= 5; attempt++) {
          log(`🔍 Session check attempt ${attempt}/5...`);
          const { data, error } = await supabase.auth.getSession();
          
          if (error) {
            log("❌ getSession error: " + error.message);
          } else if (data.session) {
            session = data.session;
            log("✅ Session found!");
            log("👤 User email: " + session.user?.email);
            log("🎫 Session expires: " + new Date(session.expires_at! * 1000).toLocaleString());
            break;
          } else {
            log("⏳ No session yet, waiting 500ms...");
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }

        // Check local storage for session data
        log("💾 Checking localStorage for session...");
        const storageKey = 'sb-banmzimcadqjdjubdnkq-auth-token';
        const storedSession = localStorage.getItem(storageKey);
        log("💾 Session in localStorage: " + (storedSession ? "YES" : "NO"));
        if (storedSession) {
          try {
            const parsed = JSON.parse(storedSession);
            log("💾 Stored user email: " + parsed?.access_token ? "Token present" : "No token");
          } catch (e) {
            log("💾 Failed to parse stored session: " + e);
          }
        }

        // Email allowlist check
        if (session?.user?.email) {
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
          
          const isAllowed = allowedEmails.includes(session.user.email);
          log("🔐 Email allowlist check: " + (isAllowed ? "ALLOWED" : "BLOCKED"));
          
          if (!isAllowed) {
            log("❌ Email " + session.user.email + " not in allowlist");
            await supabase.auth.signOut();
            log("🚪 Signed out and redirecting to login...");
            setTimeout(() => setLocation("/login"), 2000);
            return;
          }
        }

        // Final decision
        if (session) {
          log("🎉 SUCCESS! Redirecting to dashboard in 3 seconds...");
          // Clean URL
          const cleanUrl = window.location.origin + window.location.pathname;
          window.history.replaceState({}, "", cleanUrl);
          log("🧹 URL cleaned: " + cleanUrl);
          
          setTimeout(() => setLocation("/dashboard"), 3000);
        } else {
          log("💔 FAILED! No valid session found. Redirecting to login in 5 seconds...");
          setTimeout(() => setLocation("/login"), 5000);
        }

      } catch (err: any) {
        log("💥 Exception in callback: " + err.message);
        log("💥 Stack trace: " + err.stack);
        setTimeout(() => setLocation("/login"), 3000);
      }
    }

    handleAuth();
  }, [setLocation]);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">🔑 OAuth Callback Debug Console</h2>
          <p className="text-gray-600 mb-4">Watching step-by-step what happens during authentication...</p>
          
          <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
            {logs.map((line, i) => (
              <div key={i} className="mb-1">
                <span className="text-gray-500 mr-2">[{new Date().toLocaleTimeString()}]</span>
                {line}
              </div>
            ))}
            {logs.length === 0 && (
              <div className="text-gray-500">Initializing debug console...</div>
            )}
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              <strong>Debug Info:</strong> This page shows exactly what happens during OAuth callback processing. 
              Watch the console above for real-time debugging information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}