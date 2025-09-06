import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { useAuthGate } from '@/hooks/useAuthGate';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { ready, user } = useAuthGate();

  // Check if user email is in admin list
  const isAdmin = (email: string) => {
    const adminEmails = ['pankurysharma-ndco@gmail.com', 'pankhurisharma18@gmail.com'];
    return adminEmails.includes(email);
  };

  // Check if email is in allow-list
  const isAllowedEmail = (email: string) => {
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
    
    return allowedEmails.includes(email);
  };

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

  // Check email authorization
  if (!isAllowedEmail(user.email || '')) {
    console.log("Email not authorized:", user.email);
    toast({
      title: "Access denied",
      description: `Your email ${user.email} is not authorized to access this system`,
      variant: "destructive",
    });
    window.location.replace('/login');
    return null;
  }

  // Check role requirements
  if (requiredRole === 'admin' && !isAdmin(user.email || '')) {
    toast({
      title: "Access denied",
      description: "Admin privileges required",
      variant: "destructive",
    });
    setLocation('/dashboard', { replace: true });
    return null;
  }

  // All checks passed - render children
  return <>{children}</>;
}