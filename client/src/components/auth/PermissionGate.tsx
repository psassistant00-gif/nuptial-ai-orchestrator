import React from 'react';
import { useAuth } from '@/lib/auth';
import { hasPermission, type RolePermissions } from '@/lib/permissions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock } from 'lucide-react';

interface PermissionGateProps {
  permission: keyof RolePermissions;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showError?: boolean;
}

export function PermissionGate({ 
  permission, 
  children, 
  fallback = null, 
  showError = false 
}: PermissionGateProps) {
  const { user } = useAuth();
  
  if (!user) {
    return showError ? (
      <Alert className="border-red-200 bg-red-50">
        <Lock className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          Please log in to access this feature.
        </AlertDescription>
      </Alert>
    ) : fallback;
  }
  
  if (!hasPermission(user, permission)) {
    return showError ? (
      <Alert className="border-orange-200 bg-orange-50">
        <Lock className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800">
          You don't have permission to access this feature. Contact your administrator.
        </AlertDescription>
      </Alert>
    ) : fallback;
  }
  
  return <>{children}</>;
}

interface RoleGateProps {
  allowedRoles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showError?: boolean;
}

export function RoleGate({ 
  allowedRoles, 
  children, 
  fallback = null, 
  showError = false 
}: RoleGateProps) {
  const { user } = useAuth();
  
  if (!user) {
    return showError ? (
      <Alert className="border-red-200 bg-red-50">
        <Lock className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          Please log in to access this feature.
        </AlertDescription>
      </Alert>
    ) : fallback;
  }
  
  if (!allowedRoles.includes(user.role)) {
    return showError ? (
      <Alert className="border-orange-200 bg-orange-50">
        <Lock className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800">
          Access restricted to: {allowedRoles.join(', ')} roles.
        </AlertDescription>
      </Alert>
    ) : fallback;
  }
  
  return <>{children}</>;
}