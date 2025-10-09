import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";
import AuthCallback from "@/pages/auth-callback";
import AuthCallbackDebug from "@/pages/auth-callback-debug";
import AuthDebug from "@/pages/auth-debug";
import AdminPanel from "@/pages/admin";
import Analytics from "@/pages/analytics";
import Leads from "@/pages/leads";
import AdminPL from "@/pages/admin-pl";
import RoleTestPage from "@/pages/role-test";
import DailySummaryPage from "@/pages/daily-summary";
import ClientPortalPage from "@/pages/client-portal";
import AdminSecurityPage from "@/pages/admin-security";
import SolDashboard from "@/pages/sol-dashboard";
import GuestManagement from "@/pages/guest-management";
import VendorDirectory from "@/pages/vendor-directory";
import TaskManagement from "@/pages/task-management";
import TelegramSetup from "@/pages/telegram-setup";
import PrivacyPolicy from "@/pages/privacy";
import TermsOfService from "@/pages/terms";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Force production URL - critical for OAuth to work
(() => {
  const productionUrl = 'https://destination-wedding-crm-pankhurisharma1.replit.app';
  const currentUrl = window.location.href;
  
  // If not on production domain, redirect there
  if (!currentUrl.startsWith(productionUrl) && !currentUrl.includes('localhost')) {
    console.log('[redirect] Forcing production URL for OAuth compatibility');
    const newUrl = currentUrl.replace(window.location.origin, productionUrl);
    window.location.replace(newUrl);
    return;
  }
  
  // Safety net: forward stray OAuth params to callback
  try {
    const qs = new URLSearchParams(window.location.search);
    const hasCode = !!qs.get('code');
    const hasHash = typeof window.location.hash === 'string' && window.location.hash.includes('access_token');
    if ((hasCode || hasHash) && window.location.pathname !== '/auth/callback') {
      window.location.replace(`/auth/callback${window.location.search}${window.location.hash}`);
    }
  } catch (err) {
    console.error('[safety-net] Error checking OAuth params:', err);
  }
})();

function Router() {
  return (
    <Switch>
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/login" component={Login} />
      <Route path="/auth/callback" component={AuthCallback} />
      <Route path="/auth/callback/debug" component={AuthCallbackDebug} />
      <Route path="/auth-debug" component={AuthDebug} />
      
      {/* Handle Supabase OAuth redirects that might come to wrong paths */}
      <Route path="/a/:token">
        {(params) => {
          console.log("Caught malformed OAuth redirect, fixing...");
          window.location.href = window.location.href.replace(/\/a\/[^#]*/, '/auth/callback');
          return null;
        }}
      </Route>
      
      <Route path="/admin">
        <ProtectedRoute requiredRole="admin">
          <AdminPanel />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin-pl">
        <ProtectedRoute requiredRole="admin">
          <AdminPL />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/security">
        <ProtectedRoute requiredRole="admin">
          <AdminSecurityPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/leads">
        <ProtectedRoute>
          <Leads />
        </ProtectedRoute>
      </Route>
      
      <Route path="/analytics">
        <ProtectedRoute>
          <Analytics />
        </ProtectedRoute>
      </Route>
      
      <Route path="/daily-summary">
        <ProtectedRoute>
          <DailySummaryPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/sol">
        <ProtectedRoute>
          <SolDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/guests">
        <ProtectedRoute>
          <GuestManagement />
        </ProtectedRoute>
      </Route>
      
      <Route path="/vendors">
        <ProtectedRoute>
          <VendorDirectory />
        </ProtectedRoute>
      </Route>
      
      <Route path="/tasks">
        <ProtectedRoute>
          <TaskManagement />
        </ProtectedRoute>
      </Route>
      
      <Route path="/telegram-setup">
        <ProtectedRoute>
          <TelegramSetup />
        </ProtectedRoute>
      </Route>
      
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/role-test">
        <RoleTestPage />
      </Route>
      
      <Route path="/client-portal">
        <ClientPortalPage />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
