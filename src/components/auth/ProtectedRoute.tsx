import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { UserRole } from '../../types';
import { useAuthStore } from '../../store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: UserRole;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRole,
}) => {
  const { user, isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to appropriate dashboard based on user role
    const redirectPath = user.role === UserRole.CLIENT ? '/client/dashboard' : '/handyman/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};
