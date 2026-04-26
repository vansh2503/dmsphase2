import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Role } from './types';
import { useEffect } from 'react';
import { setupNavigationGuard } from './utils/navigationGuard';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminDealers from './pages/admin/Dealers';
import AdminEmployees from './pages/admin/Employees';
import AdminCustomers from './pages/admin/Customers';
import AdminInventory from './pages/admin/Inventory';
import AdminLeads from './pages/admin/Leads';
import AdminTestDrives from './pages/admin/TestDrives';
import AdminBookings from './pages/admin/Bookings';
import AdminReports from './pages/admin/Reports';

// Dealer Pages
import DealerDashboard from './pages/dealer/Dashboard';
import DealerEmployees from './pages/dealer/Employees';
import DealerInventory from './pages/dealer/Inventory';
import DealerCustomers from './pages/dealer/Customers';
import DealerLeads from './pages/dealer/Leads';
import DealerTestDrives from './pages/dealer/TestDrives';
import DealerBookings from './pages/dealer/Bookings';
import DealerReports from './pages/dealer/Reports';

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard';
import EmployeeCustomers from './pages/employee/Customers';
import EmployeeLeads from './pages/employee/Leads';
import EmployeeTestDrives from './pages/employee/TestDrives';
import EmployeeBookings from './pages/employee/Bookings';

// Shared Pages
import NotFound from './pages/NotFound';
import AccessDenied from './pages/AccessDenied';

const RootRedirect = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  switch (user?.role) {
    case Role.ADMIN:
      return <Navigate to="/admin/dashboard" replace />;
    case Role.DEALER:
      return <Navigate to="/dealer/dashboard" replace />;
    case Role.EMPLOYEE:
      return <Navigate to="/employee/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function AppRoutes() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Auth routes */}
      <Route path="/login" element={<LoginPage />} />

      {/* Admin routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dealers"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminDealers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/employees"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminEmployees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/customers"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminCustomers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/inventory"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminInventory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/leads"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminLeads />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/test-drives"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminTestDrives />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/bookings"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminBookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={[Role.ADMIN]}>
            <AdminReports />
          </ProtectedRoute>
        }
      />

      {/* Dealer routes */}
      <Route
        path="/dealer/dashboard"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/employees"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerEmployees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/inventory"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerInventory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/customers"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerCustomers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/leads"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerLeads />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/test-drives"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerTestDrives />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/bookings"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerBookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dealer/reports"
        element={
          <ProtectedRoute allowedRoles={[Role.DEALER]}>
            <DealerReports />
          </ProtectedRoute>
        }
      />

      {/* Employee routes */}
      <Route
        path="/employee/dashboard"
        element={
          <ProtectedRoute allowedRoles={[Role.EMPLOYEE]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/customers"
        element={
          <ProtectedRoute allowedRoles={[Role.EMPLOYEE]}>
            <EmployeeCustomers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/leads"
        element={
          <ProtectedRoute allowedRoles={[Role.EMPLOYEE]}>
            <EmployeeLeads />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/test-drives"
        element={
          <ProtectedRoute allowedRoles={[Role.EMPLOYEE]}>
            <EmployeeTestDrives />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/bookings"
        element={
          <ProtectedRoute allowedRoles={[Role.EMPLOYEE]}>
            <EmployeeBookings />
          </ProtectedRoute>
        }
      />

      {/* 404 */}
      <Route path="/access-denied" element={<AccessDenied />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  // Setup navigation guard on app mount
  useEffect(() => {
    setupNavigationGuard();
  }, []);

  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
