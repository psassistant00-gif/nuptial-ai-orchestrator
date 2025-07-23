import React from 'react';
import { AdminCommandCenter } from '@/components/security/AdminCommandCenter';
import { PermissionGate } from '@/components/auth/PermissionGate';
import { SecureScreenOverlay } from '@/components/security/WatermarkLayer';

export default function AdminSecurityPage() {
  return (
    <PermissionGate permission="canAccessAdmin" showError>
      <SecureScreenOverlay>
        <AdminCommandCenter />
      </SecureScreenOverlay>
    </PermissionGate>
  );
}