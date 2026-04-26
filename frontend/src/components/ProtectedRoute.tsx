import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Role } from '@/types';
import { useEffect, useState } from 'react';
import { isTokenValid } from '@/utils/navigationGuard';
import toast from 'react-hot-toast';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, isLoading, logout } = useAuth();
  const location = useLocation();
  const [accessDenied, setAccessDenied] = useState(false);

  // Validate token on every route change
  useEffect(() => {
    const token = localStorage.getItem('token');
    
    if (token && !isTokenValid(token)) {
      console.log('Invalid or expired token detected, logging out');
      logout();
    }
  }, [location.pathname, logout]);

  // Reset access denied state on location change
  useEffect(() => {
    setAccessDenied(false);
  }, [location.pathname]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Save the attempted URL for redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user) {
    // Check if user has any of the allowed roles
    const hasAccess = allowedRoles.some(allowedRole => {
      // Check primary role
      if (user.role === allowedRole) return true;
      
      // Check additional roles
      if (user.roles && user.roles.includes(allowedRole)) return true;
      
      return false;
    });
    
    if (!hasAccess) {
      // Show toast notification
      if (!accessDenied) {
        toast.error(`Access Denied: This page is restricted to ${allowedRoles.join(', ')} users only.`, {
          duration: 4000,
          position: 'top-center',
        });
        setAccessDenied(true);
      }

      // Redirect to appropriate dashboard based on primary role
      switch (user.role) {
        case Role.ADMIN:
          return <Navigate to="/admin/dashboard" replace />;
        case Role.DEALER:
          return <Navigate to="/dealer/dashboard" replace />;
        case Role.EMPLOYEE:
          return <Navigate to="/employee/dashboard" replace />;
        default:
          return <Navigate to="/login" replace />;
      }
    }
  }

  return <>{children}</>;
};
