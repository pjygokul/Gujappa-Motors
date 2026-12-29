import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePlatformAuth } from './AuthContext';
import { ShieldAlert } from 'lucide-react';

function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gujappa-silver">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-gujappa-navy/20 border-t-gujappa-orange" />
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.14em] text-gujappa-navy">
          Verifying Session…
        </p>
      </div>
    </div>
  );
}

export function RequireAdmin({ children, permission }) {
  const { adminUser, adminReady, hasPermission } = usePlatformAuth();
  const location = useLocation();

  if (!adminReady) return <AuthLoading />;
  if (!adminUser) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }
  if (permission && !hasPermission(permission)) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-heading text-xl font-bold text-gujappa-navy">Access Restricted</h2>
        <p className="mt-2 max-w-md text-sm text-gujappa-muted">
          Your role ({adminUser.roleDisplayName || adminUser.role}) does not have permission ({permission}) to access this module.
        </p>
      </div>
    );
  }
  return children;
}

export function RequireCustomer({ children }) {
  const { customer, customerReady } = usePlatformAuth();
  const location = useLocation();

  if (!customerReady) return <AuthLoading />;
  if (!customer) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}
