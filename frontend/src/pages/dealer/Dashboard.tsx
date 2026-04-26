import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/common/StatCard';
import QuickActionCard from '@/components/common/QuickActionCard';
import { dashboardService } from '@/services/dashboardService';
import { Users, TrendingUp, ShoppingCart, UserPlus, CarFront, DollarSign, Package } from 'lucide-react';
import { queryKeys } from '@/utils/queryKeys';

const DealerDashboard: React.FC = () => {
  const navigate = useNavigate();
  
  const { data: stats, isLoading } = useQuery({
    queryKey: queryKeys.dashboard.stats({}),
    queryFn: dashboardService.getDealerStats,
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
          <h1 className="text-2xl font-bold text-gray-900">Dealer Dashboard</h1>
          <p className="text-gray-800">Manage your dealership operations and track performance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            title="Total Employees"
            value={stats?.totalEmployees || 0}
            icon={Users}
            color="blue"
          />
          <StatCard
            title="Available Inventory"
            value={stats?.totalInventory || 0}
            icon={Package}
            color="blue"
          />
          <StatCard
            title="Active Leads"
            value={stats?.activeLeads || 0}
            icon={TrendingUp}
            color="green"
          />
          <StatCard
            title="Total Bookings"
            value={stats?.totalBookings || 0}
            icon={ShoppingCart}
            color="purple"
          />
          <StatCard
            title="Monthly Revenue"
            value={`₹${((stats?.monthlyRevenue || 0) / 100000).toFixed(1)}L`}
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
              label="Add Employee"
              onClick={() => navigate('/dealer/employees')}
            />
            <QuickActionCard
              icon={CarFront}
              label="Request Inventory"
              onClick={() => navigate('/dealer/inventory')}
            />
            <QuickActionCard
              icon={TrendingUp}
              label="View Leads"
              onClick={() => navigate('/dealer/leads')}
            />
            <QuickActionCard
              icon={ShoppingCart}
              label="View Bookings"
              onClick={() => navigate('/dealer/bookings')}
            />
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lead Status Overview */}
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

          {/* Booking Status Overview */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Pending Payment</span>
                <span className="font-semibold text-red-600">{stats?.pendingBookings || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Partial Payment</span>
                <span className="font-semibold text-yellow-600">{stats?.partialPayment || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-800">Paid</span>
                <span className="font-semibold text-green-600">{stats?.paidBookings || 0}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm font-medium text-gray-900">Ready for Delivery</span>
                <span className="font-bold text-blue-600">{stats?.readyForDelivery || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DealerDashboard;
