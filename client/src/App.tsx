import { lazy, Suspense } from "react";
import { Switch, Route } from "wouter";
import { featureFlags } from "@/lib/featureFlags";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";
import AdminPanel from "@/pages/admin";
import Analytics from "@/pages/analytics";
import Leads from "@/pages/leads";
import AdminPL from "@/pages/admin-pl";
import DailySummaryPage from "@/pages/daily-summary";
import GuestManagement from "@/pages/guest-management";
import VendorDirectory from "@/pages/vendor-directory";
import TaskManagement from "@/pages/task-management";
import WeddingWorkspace from "@/pages/wedding-workspace";
import FounderDashboard from "@/pages/founder-dashboard";
import Onboarding from "@/pages/onboarding";
import PrivacyPolicy from "@/pages/privacy";
import TermsOfService from "@/pages/terms";
import StrategySessionPage from "@/pages/strategy-session";
import ConsultationFunnelPage from "@/pages/consultation-funnel";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Email/password authentication - no OAuth redirect handling needed

// Couple portal and guest app are separate lazy bundles (fonts + styles load only for them).
const CouplePortal = lazy(() => import("@/pages/couple"));
const GuestApp = lazy(() => import("@/pages/guest"));
const GuestExperiencePage = lazy(() => import("@/pages/guest-experience"));

function Router() {
  return (
    <Switch>
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/strategy-session" component={StrategySessionPage} />
      <Route path="/login" component={Login} />
      {featureFlags.couplePortal && (
        <Route path="/couple">
          <Suspense fallback={null}><CouplePortal /></Suspense>
        </Route>
      )}
      {featureFlags.guestExperience && (
        <Route path="/g/:token">
          <Suspense fallback={null}><GuestApp /></Suspense>
        </Route>
      )}
      {featureFlags.guestExperience && (
        <Route path="/workspace/guest-experience">
          <ProtectedRoute>
            <Suspense fallback={null}><GuestExperiencePage /></Suspense>
          </ProtectedRoute>
        </Route>
      )}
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
      
      <Route path="/founder">
        <ProtectedRoute requiredRole="admin">
          <FounderDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/leads">
        <ProtectedRoute>
          <Leads />
        </ProtectedRoute>
      </Route>

      <Route path="/consultation-funnel">
        <ProtectedRoute>
          <ConsultationFunnelPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/analytics">
        <ProtectedRoute>
          <Analytics />
        </ProtectedRoute>
      </Route>

      <Route path="/workspace">
        <ProtectedRoute>
          <WeddingWorkspace />
        </ProtectedRoute>
      </Route>

      <Route path="/weddings/:id/workspace">
        <ProtectedRoute>
          <WeddingWorkspace />
        </ProtectedRoute>
      </Route>
      
      <Route path="/daily-summary">
        <ProtectedRoute>
          <DailySummaryPage />
        </ProtectedRoute>
      </Route>

      <Route path="/weddings/:id">
        <ProtectedRoute>
          <WeddingWorkspace />
        </ProtectedRoute>
      </Route>

      <Route path="/onboarding">
        <ProtectedRoute requiredRole="admin">
          <Onboarding />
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
