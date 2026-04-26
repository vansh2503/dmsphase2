import React from 'react';
import { useQuery } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/common/StatCard';
import { dashboardService } from '@/services/dashboardService';
import { Building2, Users, DollarSign, TrendingUp } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: dashboardService.getAdminStats,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-800">System-wide overview and statistics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Dealers"
            value={stats?.totalDealers || 0}
            icon={Building2}
            color="blue"
          />
          <StatCard
            title="Active Dealers"
            value={stats?.activeDealers || 0}
            icon={TrendingUp}
            color="green"
          />
          <StatCard
            title="Total Employees"
            value={stats?.totalEmployees || 0}
            icon={Users}
            color="purple"
          />
          <StatCard
            title="Total Revenue"
            value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`}
            icon={DollarSign}
            color="yellow"
          />
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Overview</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b">
              <span className="text-gray-800">Total Customers</span>
              <span className="font-semibold">{stats?.totalCustomers || 0}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b">
              <span className="text-gray-800">Total Vehicles</span>
              <span className="font-semibold">{stats?.totalCars || 0}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b">
              <span className="text-gray-800">Active Leads</span>
              <span className="font-semibold">{stats?.activeLeads || 0}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-gray-800">Pending Bookings</span>
              <span className="font-semibold">{stats?.pendingBookings || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
