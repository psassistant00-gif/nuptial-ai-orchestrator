import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import './App.css';

import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import GuestIntelligence from './pages/GuestIntelligence';
import VendorCommand from './pages/VendorCommand';
import RSVPAssistant from './pages/RSVPAssistant';
import ControlTower from './pages/ControlTower';
import { AuthProvider, useAuth } from './context/AuthContext';

const queryClient = new QueryClient();

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  return user ? children : <Navigate to="/" />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/guests/:weddingId" element={<PrivateRoute><GuestIntelligence /></PrivateRoute>} />
            <Route path="/vendors/:weddingId" element={<PrivateRoute><VendorCommand /></PrivateRoute>} />
            <Route path="/rsvp/:weddingId" element={<PrivateRoute><RSVPAssistant /></PrivateRoute>} />
            <Route path="/control-tower/:weddingId" element={<PrivateRoute><ControlTower /></PrivateRoute>} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;