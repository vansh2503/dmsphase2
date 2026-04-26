import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Role } from '@/types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Footer from './Footer';
import {
  LayoutDashboard,
  Users,
  Car,
  UserCircle,
  TrendingUp,
  Calendar,
  ShoppingCart,
  Menu,
  X,
  LogOut,
  Building2,
  BarChart3,
  Bell,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getNavItems = (): NavItem[] => {
    switch (user?.role) {
      case Role.ADMIN:
        return [
          { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
          { label: 'Dealers', path: '/admin/dealers', icon: <Building2 size={20} /> },
          { label: 'Employees', path: '/admin/employees', icon: <Users size={20} /> },
          { label: 'Customers', path: '/admin/customers', icon: <UserCircle size={20} /> },
          { label: 'Inventory', path: '/admin/inventory', icon: <Car size={20} /> },
          { label: 'Leads', path: '/admin/leads', icon: <TrendingUp size={20} /> },
          { label: 'Test Drives', path: '/admin/test-drives', icon: <Calendar size={20} /> },
          { label: 'Bookings', path: '/admin/bookings', icon: <ShoppingCart size={20} /> },
          { label: 'Reports', path: '/admin/reports', icon: <BarChart3 size={20} /> },
        ];
      case Role.DEALER:
        return [
          { label: 'Dashboard', path: '/dealer/dashboard', icon: <LayoutDashboard size={20} /> },
          { label: 'Employees', path: '/dealer/employees', icon: <Users size={20} /> },
          { label: 'Customers', path: '/dealer/customers', icon: <UserCircle size={20} /> },
          { label: 'Inventory', path: '/dealer/inventory', icon: <Car size={20} /> },
          { label: 'Leads', path: '/dealer/leads', icon: <TrendingUp size={20} /> },
          { label: 'Test Drives', path: '/dealer/test-drives', icon: <Calendar size={20} /> },
          { label: 'Bookings', path: '/dealer/bookings', icon: <ShoppingCart size={20} /> },
          { label: 'Reports', path: '/dealer/reports', icon: <BarChart3 size={20} /> },
        ];
      case Role.EMPLOYEE:
        return [
          { label: 'Dashboard', path: '/employee/dashboard', icon: <LayoutDashboard size={20} /> },
          { label: 'Customers', path: '/employee/customers', icon: <UserCircle size={20} /> },
          { label: 'Leads', path: '/employee/leads', icon: <TrendingUp size={20} /> },
          { label: 'Test Drives', path: '/employee/test-drives', icon: <Calendar size={20} /> },
          { label: 'Bookings', path: '/employee/bookings', icon: <ShoppingCart size={20} /> },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  // Get user display name
  const getUserDisplayName = () => {
    if (user?.role === Role.ADMIN) return 'Admin';
    return user?.email?.split('@')[0] || 'User';
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header - Dark Theme */}
      <header className="bg-gray-900 shadow-md border-b-2 border-gray-700 fixed top-0 left-0 right-0 z-30">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-md hover:bg-gray-800 text-white"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-xl font-bold text-white">DMS Core</h1>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-300 hover:bg-gray-800 rounded-md relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2">
              <UserCircle size={20} className="text-gray-300" />
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-white">{getUserDisplayName()}</p>
                <p className="text-xs text-gray-400">{user?.role}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar - Dark Theme */}
      <aside
        className={`fixed top-16 left-0 bottom-0 w-64 bg-gray-900 border-r-2 border-gray-700 transition-transform duration-300 z-20 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 flex flex-col shadow-lg`}
      >
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t-2 border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-gray-300 hover:bg-red-900 hover:text-white rounded-lg transition-colors font-medium"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col lg:ml-64 mt-16">
        {/* Main content */}
        <main className="flex-1 p-6 bg-gray-50">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>

        {/* Footer */}
        <Footer />
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-10 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default DashboardLayout;
