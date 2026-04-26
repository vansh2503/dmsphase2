import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Role } from '@/types';
import { ShieldAlert, Home } from 'lucide-react';
import Button from '@/components/common/Button';

const AccessDenied: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Auto-redirect after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      redirectToDashboard();
    }, 5000);

    return () => clearTimeout(timer);
  }, [user]);

  const redirectToDashboard = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    switch (user.role) {
      case Role.ADMIN:
        navigate('/admin/dashboard');
        break;
      case Role.DEALER:
        navigate('/dealer/dashboard');
        break;
      case Role.EMPLOYEE:
        navigate('/employee/dashboard');
        break;
      default:
        navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-red-100 text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
            <ShieldAlert size={40} className="text-red-600" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Access Denied
          </h1>

          {/* Message */}
          <p className="text-gray-700 mb-2">
            You don't have permission to access this page.
          </p>
          <p className="text-sm text-gray-600 mb-6">
            This page is restricted to users with specific roles.
          </p>

          {/* User Info */}
          {user && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
              <p className="text-sm text-gray-700 mb-1">
                You are logged in as:
              </p>
              <p className="font-semibold text-gray-900">{user.email}</p>
              <p className="text-sm text-gray-600 mt-1">
                Role: <span className="font-medium text-blue-600">{user.role}</span>
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            <Button
              onClick={redirectToDashboard}
              variant="primary"
              className="w-full"
            >
              <Home size={20} />
              Go to My Dashboard
            </Button>
            <p className="text-xs text-gray-500">
              Redirecting automatically in 5 seconds...
            </p>
          </div>

          {/* Help Text */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              If you believe you should have access to this page, please contact your administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
