import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import GuestIntelligence from './pages/GuestIntelligence';
import VendorCommand from './pages/VendorCommand';
import RSVPAssistant from './pages/RSVPAssistant';
import ControlTower from './pages/ControlTower';
import Analytics from './pages/Analytics';
import FollowUps from './pages/FollowUps';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-yellow-500 text-lg">Loading...</div>
    </div>
  );
  return user ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/guests" element={<PrivateRoute><GuestIntelligence /></PrivateRoute>} />
      <Route path="/vendors" element={<PrivateRoute><VendorCommand /></PrivateRoute>} />
      <Route path="/rsvp-assistant" element={<PrivateRoute><RSVPAssistant /></PrivateRoute>} />
      <Route path="/control-tower" element={<PrivateRoute><ControlTower /></PrivateRoute>} />
      <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
      <Route path="/follow-ups" element={<PrivateRoute><FollowUps /></PrivateRoute>} />
      <Route path="*" element={
        <div className="min-h-screen bg-gray-950 flex items-center justify-center flex-col gap-4">
          <div className="text-white text-4xl font-bold">404</div>
          <div className="text-gray-400">Page not found</div>
          <a href="/dashboard" className="text-yellow-500 underline">Go to Dashboard</a>
        </div>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
