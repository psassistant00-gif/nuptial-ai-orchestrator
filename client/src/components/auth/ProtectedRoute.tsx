import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, session, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Check if user email is in admin list
  const isAdmin = () => {
    if (!user?.email) return false;
    const adminEmails = ['pankurysharma-ndco@gmail.com', 'pankhurisharma18@gmail.com'];
    return adminEmails.includes(user.email);
  };

  // Session timeout handling (15 minutes)
  useEffect(() => {
    const SESSION_TIMEOUT = 15 * 60 * 1000; // 15 minutes in milliseconds

    const checkSession = () => {
      if (Date.now() - lastActivity > SESSION_TIMEOUT && user) {
        toast({
          title: "Session expired",
          description: "Please sign in again for security",
          variant: "destructive",
        });
        setLocation("/login");
      }
    };

    const updateActivity = () => setLastActivity(Date.now());

    // Activity listeners
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, updateActivity, true);
    });

    // Check session every minute
    const interval = setInterval(checkSession, 60000);

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, updateActivity, true);
      });
      clearInterval(interval);
    };
  }, [lastActivity, user, setLocation, toast]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user || !session) {
    setLocation("/login");
    return null;
  }

  // Check role requirements
  if (requiredRole === 'admin' && !isAdmin()) {
    toast({
      title: "Access denied",
      description: "Admin privileges required",
      variant: "destructive",
    });
    setLocation("/dashboard");
    return null;
  }

  return <>{children}</>;
}