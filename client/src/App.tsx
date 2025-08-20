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
import RoleTestPage from "@/pages/role-test";
import DailySummaryPage from "@/pages/daily-summary";
import ClientPortalPage from "@/pages/client-portal";
import AdminSecurityPage from "@/pages/admin-security";
import SolDashboard from "@/pages/sol-dashboard";
import GuestManagement from "@/pages/guest-management";
import VendorDirectory from "@/pages/vendor-directory";
import TaskManagement from "@/pages/task-management";
import TelegramSetup from "@/pages/telegram-setup";
import { useAuth } from "@/lib/auth";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/admin">
        {user ? <AdminPanel /> : <Login />}
      </Route>
      <Route path="/admin-pl">
        {user ? <AdminPL /> : <Login />}
      </Route>
      <Route path="/leads">
        {user ? <Leads /> : <Login />}
      </Route>
      <Route path="/analytics">
        {user ? <Analytics /> : <Login />}
      </Route>
      <Route path="/role-test">
        <RoleTestPage />
      </Route>
      <Route path="/daily-summary">
        {user ? <DailySummaryPage /> : <Login />}
      </Route>
      <Route path="/client-portal">
        <ClientPortalPage />
      </Route>
      <Route path="/admin/security">
        {user ? <AdminSecurityPage /> : <Login />}
      </Route>
      <Route path="/sol">
        {user ? <SolDashboard /> : <Login />}
      </Route>
      <Route path="/guests">
        {user ? <GuestManagement /> : <Login />}
      </Route>
      <Route path="/vendors">
        {user ? <VendorDirectory /> : <Login />}
      </Route>
      <Route path="/tasks">
        {user ? <TaskManagement /> : <Login />}
      </Route>
      <Route path="/telegram-setup">
        {user ? <TelegramSetup /> : <Login />}
      </Route>
      <Route path="/dashboard">
        {user ? <Dashboard /> : <Login />}
      </Route>
      <Route path="/">
        {user ? <Dashboard /> : <Login />}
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
