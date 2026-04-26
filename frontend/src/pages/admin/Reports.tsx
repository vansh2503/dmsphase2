import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download, Calendar } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import { adminBookingService } from '@/services/bookingService';
import { adminLeadService } from '@/services/leadService';
import { dealerService } from '@/services/dealerService';
import { adminEmployeeService } from '@/services/employeeService';
import { downloadCSV, flattenForCSV } from '@/utils/csvExport';
import toast, { Toaster } from 'react-hot-toast';
import { queryKeys } from '@/utils/queryKeys';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

type TabType = 'overview' | 'revenue' | 'sales' | 'dealers' | 'employees';

const AdminReports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [filterDealerId, setFilterDealerId] = useState<number | undefined>();

  // Fetch data
  const { data: bookings = [] } = useQuery({
    queryKey: ['bookings-report'],
    queryFn: adminBookingService.getAll,
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads-report'],
    queryFn: adminLeadService.getAll,
  });

  const { data: dealers = [] } = useQuery({
    queryKey: queryKeys.dealers.all,
    queryFn: dealerService.getAll,
  });

  const { data: employeesPage } = useQuery({
    queryKey: ['employees-report'],
    queryFn: () => adminEmployeeService.getAll({}),
  });

  const employees = employeesPage?.content || [];

  // Filter data by date range
  const filterByDateRange = <T extends { createdAt: string }>(data: T[]): T[] => {
    let filtered = data;
    
    if (dateFrom) {
      filtered = filtered.filter(item => 
        new Date(item.createdAt) >= new Date(dateFrom)
      );
    }
    
    if (dateTo) {
      filtered = filtered.filter(item => 
        new Date(item.createdAt) <= new Date(dateTo)
      );
    }
    
    return filtered;
  };

  // Calculate overview metrics
  const filteredBookings = filterByDateRange(bookings);
  const filteredLeads = filterByDateRange(leads);

  const totalRevenue = filteredBookings.reduce((sum, b) => sum + b.finalAmount, 0);
  const totalBookings = filteredBookings.length;
  const totalLeads = filteredLeads.length;
  const wonLeads = filteredLeads.filter(l => l.status === 'WON').length;
  const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0;
  const averageTicketSize = totalBookings > 0 ? totalRevenue / totalBookings : 0;

  // Revenue by dealer
  const revenueByDealer = dealers.map(dealer => {
    const dealerBookings = filteredBookings.filter(b => b.dealerId === dealer.id);
    const revenue = dealerBookings.reduce((sum, b) => sum + b.finalAmount, 0);
    return {
      dealerId: dealer.id,
      dealerName: dealer.businessName,
      revenue,
      bookings: dealerBookings.length,
      percentage: totalRevenue > 0 ? (revenue / totalRevenue) * 100 : 0,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Sales by dealer
  const salesByDealer = dealers.map(dealer => {
    const dealerBookings = filteredBookings.filter(b => b.dealerId === dealer.id);
    return {
      dealerId: dealer.id,
      dealerName: dealer.businessName,
      totalSales: dealerBookings.length,
      revenue: dealerBookings.reduce((sum, b) => sum + b.finalAmount, 0),
    };
  }).sort((a, b) => b.totalSales - a.totalSales);

  // Dealer performance
  const dealerPerformance = dealers.map(dealer => {
    const dealerLeads = filteredLeads.filter(l => l.dealerId === dealer.id);
    const dealerBookings = filteredBookings.filter(b => b.dealerId === dealer.id);
    const dealerEmployees = employees.filter(e => e.dealerId === dealer.id && e.isActive);
    const revenue = dealerBookings.reduce((sum, b) => sum + b.finalAmount, 0);
    const convRate = dealerLeads.length > 0 
      ? (dealerBookings.length / dealerLeads.length) * 100 
      : 0;
    
    return {
      dealerId: dealer.id,
      dealerName: dealer.businessName,
      totalLeads: dealerLeads.length,
      totalBookings: dealerBookings.length,
      totalRevenue: revenue,
      conversionRate: convRate,
      averageTicketSize: dealerBookings.length > 0 ? revenue / dealerBookings.length : 0,
      activeEmployees: dealerEmployees.length,
    };
  }).sort((a, b) => b.totalRevenue - a.totalRevenue);

  // Employee performance
  const employeePerformance = employees.map(employee => {
    const empLeads = filteredLeads.filter(l => l.employeeId === employee.id);
    const empBookings = filteredBookings.filter(b => b.employeeId === employee.id);
    const revenue = empBookings.reduce((sum, b) => sum + b.finalAmount, 0);
    const convertedLeads = empLeads.filter(l => l.status === 'WON').length;
    const convRate = empLeads.length > 0 ? (convertedLeads / empLeads.length) * 100 : 0;
    
    return {
      employeeId: employee.id,
      employeeName: `${employee.firstName} ${employee.lastName}`,
      dealerId: employee.dealerId,
      dealerName: employee.dealerName || 'N/A',
      totalLeads: empLeads.length,
      convertedLeads,
      totalBookings: empBookings.length,
      totalRevenue: revenue,
      conversionRate: convRate,
    };
  }).sort((a, b) => b.totalRevenue - a.totalRevenue);

  // Export handlers
  const handleExportRevenue = () => {
    downloadCSV(flattenForCSV(revenueByDealer), 'revenue_report');
    toast.success('Revenue report exported successfully');
  };

  const handleExportSales = () => {
    downloadCSV(flattenForCSV(salesByDealer), 'sales_report');
    toast.success('Sales report exported successfully');
  };

  const handleExportDealers = () => {
    downloadCSV(flattenForCSV(dealerPerformance), 'dealer_performance_report');
    toast.success('Dealer performance report exported successfully');
  };

  const handleExportEmployees = () => {
    downloadCSV(flattenForCSV(employeePerformance), 'employee_performance_report');
    toast.success('Employee performance report exported successfully');
  };

  const handleClearFilters = () => {
    setDateFrom('');
    setDateTo('');
    setFilterDealerId(undefined);
  };

  // Chart colors
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  // Prepare chart data
  const revenueChartData = revenueByDealer.slice(0, 10).map(d => ({
    name: d.dealerName.length > 15 ? d.dealerName.substring(0, 15) + '...' : d.dealerName,
    revenue: Math.round(d.revenue / 100000), // Convert to lakhs
  }));

  const salesChartData = salesByDealer.slice(0, 10).map(d => ({
    name: d.dealerName.length > 15 ? d.dealerName.substring(0, 15) + '...' : d.dealerName,
    sales: d.totalSales,
  }));

  const performancePieData = dealerPerformance.slice(0, 5).map(d => ({
    name: d.dealerName.length > 20 ? d.dealerName.substring(0, 20) + '...' : d.dealerName,
    value: Math.round(d.totalRevenue / 100000), // Convert to lakhs
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="text-blue-600" />
            Reports & Analytics
          </h1>
          <p className="text-gray-800">Comprehensive business intelligence and performance metrics</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={20} className="text-gray-800" />
            <h3 className="font-semibold text-gray-900">Date Range Filter</h3>
            <span className="text-sm text-red-500 ml-2">* Required for accurate reporting</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date From <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date To <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dealer (Optional)
              </label>
              <SelectNative
                value={filterDealerId || ''}
                onChange={(e) => {
                  const value = e.target.value ? Number(e.target.value) : undefined;
                  setFilterDealerId(value);
                }}
              >
                <option value="">All Dealers</option>
                {dealers.map((dealer) => (
                  <option key={dealer.id} value={dealer.id}>
                    {dealer.businessName}
                  </option>
                ))}
              </SelectNative>
            </div>
            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleClearFilters}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('revenue')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap ${
                activeTab === 'revenue'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              Revenue
            </button>
            <button
              onClick={() => setActiveTab('sales')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap ${
                activeTab === 'sales'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              Sales
            </button>
            <button
              onClick={() => setActiveTab('dealers')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap ${
                activeTab === 'dealers'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              Dealer Performance
            </button>
            <button
              onClick={() => setActiveTab('employees')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors whitespace-nowrap ${
                activeTab === 'employees'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              Employee Performance
            </button>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-800 mb-1">Total Revenue</div>
                <div className="text-3xl font-bold text-green-600">
                  ₹{(totalRevenue / 1000000).toFixed(2)}M
                </div>
                <div className="text-xs text-gray-700 mt-1">
                  From {totalBookings} bookings
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-800 mb-1">Total Leads</div>
                <div className="text-3xl font-bold text-blue-600">{totalLeads}</div>
                <div className="text-xs text-gray-700 mt-1">
                  {wonLeads} converted
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-800 mb-1">Conversion Rate</div>
                <div className="text-3xl font-bold text-purple-600">
                  {conversionRate.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-700 mt-1">
                  Lead to booking
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-800 mb-1">Avg Ticket Size</div>
                <div className="text-3xl font-bold text-orange-600">
                  ₹{(averageTicketSize / 100000).toFixed(2)}L
                </div>
                <div className="text-xs text-gray-700 mt-1">
                  Per booking
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">Top Performing Dealer</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {revenueByDealer[0]?.dealerName || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-800">
                    ₹{((revenueByDealer[0]?.revenue || 0) / 1000000).toFixed(2)}M revenue
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">Top Performing Employee</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {employeePerformance[0]?.employeeName || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-800">
                    ₹{((employeePerformance[0]?.totalRevenue || 0) / 100000).toFixed(2)}L revenue
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">Active Dealers</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {dealers.filter(d => d.isActive).length}
                  </div>
                  <div className="text-sm text-gray-800">
                    {employees.filter(e => e.isActive).length} active employees
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Revenue Tab */}
        {activeTab === 'revenue' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Revenue by Dealer</h3>
              <Button variant="outline" size="sm" onClick={handleExportRevenue}>
                <Download size={16} />
                Export CSV
              </Button>
            </div>

            {/* Revenue Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="text-md font-semibold mb-4 text-gray-900">Top 10 Dealers by Revenue (in Lakhs)</h4>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis label={{ value: 'Revenue (₹ Lakhs)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip 
                    formatter={(value: number) => [`₹${value}L`, 'Revenue']}
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3B82F6" name="Revenue (₹ Lakhs)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Revenue Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Dealer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Revenue</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Bookings</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Percentage</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {revenueByDealer.map((dealer) => (
                    <tr key={dealer.dealerId}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {dealer.dealerName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{dealer.revenue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {dealer.bookings}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {dealer.percentage.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sales Tab */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Sales by Dealer</h3>
              <Button variant="outline" size="sm" onClick={handleExportSales}>
                <Download size={16} />
                Export CSV
              </Button>
            </div>

            {/* Sales Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="text-md font-semibold mb-4 text-gray-900">Top 10 Dealers by Sales Volume</h4>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={salesChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis label={{ value: 'Number of Sales', angle: -90, position: 'insideLeft' }} />
                  <Tooltip 
                    formatter={(value: number) => [value, 'Sales']}
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                  />
                  <Legend />
                  <Bar dataKey="sales" fill="#10B981" name="Total Sales" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Sales Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Dealer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total Sales</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Revenue</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Avg per Sale</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {salesByDealer.map((dealer) => (
                    <tr key={dealer.dealerId}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {dealer.dealerName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {dealer.totalSales}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{dealer.revenue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        ₹{dealer.totalSales > 0 ? (dealer.revenue / dealer.totalSales).toLocaleString() : 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Dealer Performance Tab */}
        {activeTab === 'dealers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Dealer Performance</h3>
              <Button variant="outline" size="sm" onClick={handleExportDealers}>
                <Download size={16} />
                Export CSV
              </Button>
            </div>

            {/* Performance Pie Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="text-md font-semibold mb-4 text-gray-900">Top 5 Dealers Revenue Distribution (in Lakhs)</h4>
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={performancePieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {performancePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [`₹${value}L`, 'Revenue']}
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Performance Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Dealer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Leads</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Bookings</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Revenue</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Conv Rate</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Avg Ticket</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Employees</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dealerPerformance.map((dealer) => (
                    <tr key={dealer.dealerId}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {dealer.dealerName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {dealer.totalLeads}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {dealer.totalBookings}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{dealer.totalRevenue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {dealer.conversionRate.toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        ₹{dealer.averageTicketSize.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {dealer.activeEmployees}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Employee Performance Tab */}
        {activeTab === 'employees' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Employee Performance</h3>
              <Button variant="outline" size="sm" onClick={handleExportEmployees}>
                <Download size={16} />
                Export CSV
              </Button>
            </div>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Dealer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Leads</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Converted</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Bookings</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Revenue</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Conv Rate</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {employeePerformance.map((employee) => (
                    <tr key={employee.employeeId}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {employee.employeeName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {employee.dealerName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {employee.totalLeads}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {employee.convertedLeads}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {employee.totalBookings}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ₹{employee.totalRevenue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                        {employee.conversionRate.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default AdminReports;
