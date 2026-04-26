import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Table from '@/components/common/Table';
import { bookingService } from '@/services/bookingService';
import { leadService } from '@/services/leadService';
import { employeeService } from '@/services/employeeService';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { BarChart3, Download, TrendingUp, DollarSign, Users, Target } from 'lucide-react';
import { downloadCSV } from '@/utils/csvExport';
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

// Date range validation schema
const dateRangeSchema = z.object({
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
}).refine((data) => new Date(data.startDate) <= new Date(data.endDate), {
  message: 'End date must be after start date',
  path: ['endDate'],
});

type DateRangeForm = z.infer<typeof dateRangeSchema>;

const DealerReports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'sales' | 'employees'>('overview');
  const [filterEmployeeId, setFilterEmployeeId] = useState<number | undefined>();

  // Date range form
  const dateForm = useForm<DateRangeForm>({
    resolver: zodResolver(dateRangeSchema),
    defaultValues: {
      startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
    },
  });

  const startDate = dateForm.watch('startDate');
  const endDate = dateForm.watch('endDate');

  // Fetch employees for filter
  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: employeeService.getActive,
  });

  // Fetch bookings for reports
  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ['bookings-report', startDate, endDate],
    queryFn: async () => {
      const allBookings = await bookingService.getAll();
      return allBookings.filter(booking => {
        const bookingDate = new Date(booking.bookingDate);
        return bookingDate >= new Date(startDate) && bookingDate <= new Date(endDate);
      });
    },
  });

  // Fetch leads for reports
  const { data: leads = [], isLoading: leadsLoading } = useQuery({
    queryKey: ['leads-report', startDate, endDate],
    queryFn: async () => {
      const allLeads = await leadService.getAll();
      return allLeads.filter(lead => {
        const leadDate = new Date(lead.createdAt);
        return leadDate >= new Date(startDate) && leadDate <= new Date(endDate);
      });
    },
  });

  // Calculate overview metrics
  const overviewMetrics = React.useMemo(() => {
    const totalRevenue = bookings.reduce((sum, b) => sum + b.finalAmount, 0);
    const totalBookings = bookings.length;
    const totalLeads = leads.length;
    const wonLeads = leads.filter(l => l.status === 'WON').length;
    const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0;
    const averageTicketSize = totalBookings > 0 ? totalRevenue / totalBookings : 0;

    return {
      totalRevenue,
      totalBookings,
      totalLeads,
      wonLeads,
      conversionRate,
      averageTicketSize,
    };
  }, [bookings, leads]);

  // Calculate monthly revenue
  const monthlyRevenue = React.useMemo(() => {
    const monthlyData: { [key: string]: { revenue: number; bookings: number } } = {};
    
    bookings.forEach(booking => {
      const month = new Date(booking.bookingDate).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      });
      
      if (!monthlyData[month]) {
        monthlyData[month] = { revenue: 0, bookings: 0 };
      }
      
      monthlyData[month].revenue += booking.finalAmount;
      monthlyData[month].bookings += 1;
    });

    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      bookings: data.bookings,
    }));
  }, [bookings]);

  // Calculate employee performance
  const employeePerformance = React.useMemo(() => {
    const performanceMap: { [key: number]: any } = {};

    employees.forEach(emp => {
      performanceMap[emp.id] = {
        employeeId: emp.id,
        employeeName: `${emp.firstName} ${emp.lastName}`,
        designation: emp.designation,
        totalLeads: 0,
        convertedLeads: 0,
        totalBookings: 0,
        totalRevenue: 0,
        conversionRate: 0,
      };
    });

    leads.forEach(lead => {
      if (lead.employeeId && performanceMap[lead.employeeId]) {
        performanceMap[lead.employeeId].totalLeads += 1;
        if (lead.status === 'WON') {
          performanceMap[lead.employeeId].convertedLeads += 1;
        }
      }
    });

    bookings.forEach(booking => {
      if (booking.employeeId && performanceMap[booking.employeeId]) {
        performanceMap[booking.employeeId].totalBookings += 1;
        performanceMap[booking.employeeId].totalRevenue += booking.finalAmount;
      }
    });

    Object.values(performanceMap).forEach((perf: any) => {
      perf.conversionRate = perf.totalLeads > 0 
        ? (perf.convertedLeads / perf.totalLeads) * 100 
        : 0;
    });

    let result = Object.values(performanceMap);
    
    // Apply employee filter
    if (filterEmployeeId) {
      result = result.filter((perf: any) => perf.employeeId === filterEmployeeId);
    }

    return result;
  }, [employees, leads, bookings, filterEmployeeId]);

  // Calculate top selling models
  const topModels = React.useMemo(() => {
    const modelMap: { [key: string]: { count: number; revenue: number } } = {};

    bookings.forEach(booking => {
      const model = booking.carDetails || 'Unknown';
      if (!modelMap[model]) {
        modelMap[model] = { count: 0, revenue: 0 };
      }
      modelMap[model].count += 1;
      modelMap[model].revenue += booking.finalAmount;
    });

    return Object.entries(modelMap)
      .map(([model, data]) => ({
        model,
        totalSold: data.count,
        revenue: data.revenue,
      }))
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 10);
  }, [bookings]);

  // Export handlers
  const handleExportRevenue = () => {
    const data = monthlyRevenue.map(item => ({
      Month: item.month,
      Revenue: `₹${item.revenue.toLocaleString()}`,
      Bookings: item.bookings,
    }));
    downloadCSV(data, `revenue-report-${startDate}-to-${endDate}`);
    toast.success('Revenue report exported successfully');
  };

  const handleExportSales = () => {
    const data = topModels.map(item => ({
      Model: item.model,
      'Total Sold': item.totalSold,
      Revenue: `₹${item.revenue.toLocaleString()}`,
    }));
    downloadCSV(data, `sales-report-${startDate}-to-${endDate}`);
    toast.success('Sales report exported successfully');
  };

  const handleExportEmployees = () => {
    const data = employeePerformance.map((emp: any) => ({
      Employee: emp.employeeName,
      Designation: emp.designation,
      'Total Leads': emp.totalLeads,
      'Converted Leads': emp.convertedLeads,
      'Total Bookings': emp.totalBookings,
      'Total Revenue': `₹${emp.totalRevenue.toLocaleString()}`,
      'Conversion Rate': `${emp.conversionRate.toFixed(1)}%`,
    }));
    downloadCSV(data, `employee-performance-${startDate}-to-${endDate}`);
    toast.success('Employee performance report exported successfully');
  };

  // Employee performance table columns
  const employeeColumns = [
    {
      header: 'Employee',
      accessor: (row: any) => (
        <div>
          <div className="font-medium text-gray-900">{row.employeeName}</div>
          <div className="text-sm text-gray-700">{row.designation}</div>
        </div>
      ),
    },
    {
      header: 'Total Leads',
      accessor: (row: any) => row.totalLeads,
    },
    {
      header: 'Converted',
      accessor: (row: any) => (
        <span className="text-green-600 font-medium">{row.convertedLeads}</span>
      ),
    },
    {
      header: 'Bookings',
      accessor: (row: any) => row.totalBookings,
    },
    {
      header: 'Revenue',
      accessor: (row: any) => `₹${row.totalRevenue.toLocaleString()}`,
    },
    {
      header: 'Conversion Rate',
      accessor: (row: any) => (
        <span className={`font-medium ${
          row.conversionRate >= 50 ? 'text-green-600' : 
          row.conversionRate >= 30 ? 'text-yellow-600' : 
          'text-red-600'
        }`}>
          {row.conversionRate.toFixed(1)}%
        </span>
      ),
    },
  ];

  // Top models table columns
  const modelColumns = [
    {
      header: 'Model',
      accessor: 'model' as const,
    },
    {
      header: 'Total Sold',
      accessor: (row: any) => (
        <span className="font-medium text-gray-900">{row.totalSold}</span>
      ),
    },
    {
      header: 'Revenue',
      accessor: (row: any) => (
        <span className="font-medium text-green-600">₹{row.revenue.toLocaleString()}</span>
      ),
    },
  ];

  const isLoading = bookingsLoading || leadsLoading;

  // Chart colors
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  // Prepare chart data for employee performance
  const employeeChartData = employeePerformance.slice(0, 10).map((emp: any) => ({
    name: emp.employeeName.length > 15 ? emp.employeeName.substring(0, 15) + '...' : emp.employeeName,
    revenue: Math.round(emp.totalRevenue / 100000), // Convert to lakhs
    bookings: emp.totalBookings,
  }));

  // Prepare chart data for top models
  const modelChartData = topModels.slice(0, 8).map(model => ({
    name: model.model.length > 20 ? model.model.substring(0, 20) + '...' : model.model,
    value: model.totalSold,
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
          <p className="text-gray-800">View performance metrics and generate reports</p>
        </div>

        {/* Date Range Filter */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Date Range</h3>
          <form className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Start Date"
                type="date"
                required
                {...dateForm.register('startDate')}
                error={dateForm.formState.errors.startDate?.message}
              />
              <Input
                label="End Date"
                type="date"
                required
                {...dateForm.register('endDate')}
                error={dateForm.formState.errors.endDate?.message}
              />
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    dateForm.reset({
                      startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
                      endDate: new Date().toISOString().split('T')[0],
                    });
                  }}
                  className="w-full"
                >
                  Reset to Last Month
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-700 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <BarChart3 size={18} />
                  Overview
                </div>
              </button>
              <button
                onClick={() => setActiveTab('revenue')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'revenue'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-700 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <DollarSign size={18} />
                  Revenue
                </div>
              </button>
              <button
                onClick={() => setActiveTab('sales')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'sales'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-700 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <TrendingUp size={18} />
                  Sales
                </div>
              </button>
              <button
                onClick={() => setActiveTab('employees')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'employees'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-700 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users size={18} />
                  Employee Performance
                </div>
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <>
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-green-700">Total Revenue</span>
                          <DollarSign className="text-green-600" size={24} />
                        </div>
                        <div className="text-3xl font-bold text-green-900">
                          ₹{(overviewMetrics.totalRevenue / 100000).toFixed(2)}L
                        </div>
                        <div className="text-sm text-green-600 mt-1">
                          {overviewMetrics.totalBookings} bookings
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-blue-700">Total Leads</span>
                          <Target className="text-blue-600" size={24} />
                        </div>
                        <div className="text-3xl font-bold text-blue-900">
                          {overviewMetrics.totalLeads}
                        </div>
                        <div className="text-sm text-blue-600 mt-1">
                          {overviewMetrics.wonLeads} won
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-purple-700">Conversion Rate</span>
                          <TrendingUp className="text-purple-600" size={24} />
                        </div>
                        <div className="text-3xl font-bold text-purple-900">
                          {overviewMetrics.conversionRate.toFixed(1)}%
                        </div>
                        <div className="text-sm text-purple-600 mt-1">
                          Avg ticket: ₹{(overviewMetrics.averageTicketSize / 1000).toFixed(0)}K
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                          <p className="text-gray-700">
                            Generated <strong>₹{overviewMetrics.totalRevenue.toLocaleString()}</strong> in revenue 
                            from <strong>{overviewMetrics.totalBookings}</strong> bookings
                          </p>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                          <p className="text-gray-700">
                            Converted <strong>{overviewMetrics.wonLeads}</strong> out of <strong>{overviewMetrics.totalLeads}</strong> leads 
                            ({overviewMetrics.conversionRate.toFixed(1)}% conversion rate)
                          </p>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-purple-500 rounded-full mt-1.5"></div>
                          <p className="text-gray-700">
                            Average ticket size of <strong>₹{overviewMetrics.averageTicketSize.toLocaleString()}</strong> per booking
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Revenue Tab */}
                {activeTab === 'revenue' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-900">Monthly Revenue Breakdown</h3>
                      <Button variant="outline" size="sm" onClick={handleExportRevenue}>
                        <Download size={16} />
                        Export CSV
                      </Button>
                    </div>

                    {/* Revenue Line Chart */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="text-md font-semibold mb-4 text-gray-900">Revenue Trend</h4>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={monthlyRevenue}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis label={{ value: 'Revenue (₹)', angle: -90, position: 'insideLeft' }} />
                          <Tooltip 
                            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                          />
                          <Legend />
                          <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} name="Revenue" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                              Month
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                              Revenue
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                              Bookings
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                              Avg per Booking
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {monthlyRevenue.map((item, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {item.month}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">
                                ₹{item.revenue.toLocaleString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {item.bookings}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                ₹{(item.revenue / item.bookings).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-gray-50">
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                              Total
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                              ₹{overviewMetrics.totalRevenue.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                              {overviewMetrics.totalBookings}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                              ₹{overviewMetrics.averageTicketSize.toLocaleString()}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}

                {/* Sales Tab */}
                {activeTab === 'sales' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-900">Top Selling Models</h3>
                      <Button variant="outline" size="sm" onClick={handleExportSales}>
                        <Download size={16} />
                        Export CSV
                      </Button>
                    </div>

                    {/* Sales Pie Chart */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="text-md font-semibold mb-4 text-gray-900">Sales Distribution by Model</h4>
                      <ResponsiveContainer width="100%" height={400}>
                        <PieChart>
                          <Pie
                            data={modelChartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {modelChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value: number) => [value, 'Units Sold']}
                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <Table data={topModels} columns={modelColumns} isLoading={false} />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="text-sm text-blue-700 mb-1">Total Sales</div>
                        <div className="text-2xl font-bold text-blue-900">{overviewMetrics.totalBookings}</div>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4">
                        <div className="text-sm text-green-700 mb-1">Total Revenue</div>
                        <div className="text-2xl font-bold text-green-900">
                          ₹{(overviewMetrics.totalRevenue / 100000).toFixed(2)}L
                        </div>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-4">
                        <div className="text-sm text-purple-700 mb-1">Avg Ticket Size</div>
                        <div className="text-2xl font-bold text-purple-900">
                          ₹{(overviewMetrics.averageTicketSize / 1000).toFixed(0)}K
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Employee Performance Tab */}
                {activeTab === 'employees' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-900">Employee Performance</h3>
                      <div className="flex gap-2">
                        <SelectNative
                          value={filterEmployeeId || ''}
                          onChange={(e) => setFilterEmployeeId(e.target.value ? Number(e.target.value) : undefined)}
                        >
                          <option value="">All Employees</option>
                          {employees.map((employee) => (
                            <option key={employee.id} value={employee.id}>
                              {employee.firstName} {employee.lastName}
                            </option>
                          ))}
                        </SelectNative>
                        <Button variant="outline" size="sm" onClick={handleExportEmployees}>
                          <Download size={16} />
                          Export CSV
                        </Button>
                      </div>
                    </div>

                    {/* Employee Performance Bar Chart */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h4 className="text-md font-semibold mb-4 text-gray-900">Top 10 Employees by Revenue (in Lakhs)</h4>
                      <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={employeeChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                          <YAxis label={{ value: 'Revenue (₹ Lakhs)', angle: -90, position: 'insideLeft' }} />
                          <Tooltip 
                            formatter={(value: number, name: string) => {
                              if (name === 'revenue') return [`₹${value}L`, 'Revenue'];
                              return [value, 'Bookings'];
                            }}
                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                          />
                          <Legend />
                          <Bar dataKey="revenue" fill="#3B82F6" name="Revenue (₹ Lakhs)" />
                          <Bar dataKey="bookings" fill="#10B981" name="Bookings" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <Table data={employeePerformance} columns={employeeColumns} isLoading={false} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default DealerReports;
