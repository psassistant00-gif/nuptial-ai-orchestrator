import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { useAuthGate } from '@/hooks/useAuthGate';
import { normalizeRole } from '@/lib/permissions';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { ready, user } = useAuthGate();

  // Wait for auth to be ready
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-300 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // No user after auth is ready - redirect to login
  if (!user) {
    console.log("No user found after auth ready, redirecting to login");
    window.location.replace('/login');
    return null;
  }

  // MVP v1 is internal-only. Client/vendor records exist, but external login is frozen.
  const role = normalizeRole(user.role);
  const internalRoles = ['admin', 'partner', 'wedding_planner_executive'];
  if (!internalRoles.includes(role)) {
    toast({
      title: "Access disabled",
      description: "Client and vendor login are not enabled for the internal MVP test run.",
      variant: "destructive",
    });
    window.location.replace('/login');
    return null;
  }

  if (requiredRole === 'admin' && role !== 'admin') {
    toast({
      title: "Access denied",
      description: "Admin privileges required",
      variant: "destructive",
    });
    setLocation('/workspace', { replace: true });
    return null;
  }

  // All checks passed - render children
  return <>{children}</>;
}
