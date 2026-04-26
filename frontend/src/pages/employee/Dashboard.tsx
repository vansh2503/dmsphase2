import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/common/StatCard';
import QuickActionCard from '@/components/common/QuickActionCard';
import { dashboardService } from '@/services/dashboardService';
import { Calendar, ShoppingCart, DollarSign, Target, UserPlus, CalendarPlus } from 'lucide-react';
import { queryKeys } from '@/utils/queryKeys';

const EmployeeDashboard: React.FC = () => {
  const navigate = useNavigate();
  
  const { data: stats, isLoading } = useQuery({
    queryKey: queryKeys.dashboard.stats({}),
    queryFn: dashboardService.getEmployeeStats,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employee Dashboard</h1>
          <p className="text-gray-800">Manage your sales pipeline and track performance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            title="Assigned Leads"
            value={stats?.myActiveLeads || 0}
            icon={Target}
            color="blue"
          />
          <StatCard
            title="Follow-ups Today"
            value={stats?.followupsToday || 0}
            icon={Calendar}
            color="yellow"
          />
          <StatCard
            title="Test Drives"
            value={stats?.myTestDrives || 0}
            icon={Calendar}
            color="purple"
          />
          <StatCard
            title="Bookings Closed"
            value={stats?.myBookings || 0}
            icon={ShoppingCart}
            color="green"
          />
          <StatCard
            title="My Revenue"
            value={`₹${((stats?.myRevenue || 0) / 100000).toFixed(1)}L`}
            icon={DollarSign}
            color="green"
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              icon={UserPlus}
              label="Add Customer"
              onClick={() => navigate('/employee/customers')}
            />
            <QuickActionCard
              icon={Target}
              label="View Leads"
              onClick={() => navigate('/employee/leads')}
            />
            <QuickActionCard
              icon={CalendarPlus}
              label="Schedule Test Drive"
              onClick={() => navigate('/employee/test-drives')}
            />
            <QuickActionCard
              icon={ShoppingCart}
              label="View Bookings"
              onClick={() => navigate('/employee/bookings')}
            />
          </div>
        </div>

        {/* Performance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lead Pipeline */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Pipeline</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">New Leads</span>
                <span className="font-semibold text-blue-600">{stats?.newLeads || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Qualified Leads</span>
                <span className="font-semibold text-yellow-600">{stats?.qualifiedLeads || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Won Leads</span>
                <span className="font-semibold text-green-600">{stats?.wonLeads || 0}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm font-medium text-gray-900">Conversion Rate</span>
                <span className="font-bold text-purple-600">
                  {stats?.conversionRate ? `${stats.conversionRate.toFixed(1)}%` : '0%'}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Total Customers</span>
                <span className="font-semibold text-gray-900">{stats?.myCustomers || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Active Leads</span>
                <span className="font-semibold text-gray-900">{stats?.myActiveLeads || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Completed Test Drives</span>
                <span className="font-semibold text-gray-900">{stats?.completedTestDrives || 0}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm font-medium text-gray-900">Total Revenue</span>
                <span className="font-bold text-green-600">
                  ₹{((stats?.myRevenue || 0) / 100000).toFixed(2)}L
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeDashboard;
