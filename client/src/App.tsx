import { Switch, Route } from "wouter";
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
import AdminSecurityPage from "@/pages/admin-security";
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

function Router() {
  return (
    <Switch>
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/strategy-session" component={StrategySessionPage} />
      <Route path="/login" component={Login} />
      <Route path="/signup">
        <NotFound />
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

      <Route path="/founder">
        <ProtectedRoute requiredRole="admin">
          <FounderDashboard />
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
      
      <Route path="/sol">
        <NotFound />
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
        <NotFound />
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
        <NotFound />
      </Route>
      
      <Route path="/client-portal">
        <NotFound />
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
