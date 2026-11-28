import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // If target is super-admin, redirect to super-admin login
    if (location.pathname.startsWith('/super-admin')) {
      return <Navigate to={`/super-admin/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
    }
    // If target is admin, redirect to admin login
    if (location.pathname.startsWith('/admin') || location.pathname.startsWith('/operations')) {
      return <Navigate to={`/admin/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
    }
    // Redirect unauthenticated user to login with return path
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Check role authorization
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Strictly isolate roles: each role is directed to its authoritative dashboard
    if (user.role === 'super_admin') {
      return <Navigate to="/super-admin/dashboard" replace />;
    }
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/customer/dashboard" replace />;
  }

  return <>{children}</>;
};
