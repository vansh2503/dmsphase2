import api from './api';
import { ApiResponse } from '@/types';

// Report Types
export interface ReportParams {
  startDate: string;
  endDate: string;
  dealerId?: number;
  employeeId?: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  bookings: number;
}

export interface DealerRevenue {
  dealerId: number;
  dealerName: string;
  revenue: number;
  bookings: number;
  percentage: number;
}

export interface EmployeeRevenue {
  employeeId: number;
  employeeName: string;
  dealerName: string;
  revenue: number;
  bookings: number;
  leads: number;
}

export interface RevenueReport {
  totalRevenue: number;
  monthlyRevenue: MonthlyRevenue[];
  revenueByDealer: DealerRevenue[];
  revenueByEmployee: EmployeeRevenue[];
  averageTicketSize: number;
  growthRate: number;
}

export interface ModelSales {
  make: string;
  model: string;
  variant: string;
  totalSold: number;
  revenue: number;
}

export interface DealerSales {
  dealerId: number;
  dealerName: string;
  totalSales: number;
  revenue: number;
}

export interface SalesReport {
  totalSales: number;
  topModels: ModelSales[];
  salesByDealer: DealerSales[];
  conversionRate: number;
  averageSalesPerDay: number;
}

export interface DealerPerformance {
  dealerId: number;
  dealerName: string;
  totalLeads: number;
  totalBookings: number;
  totalRevenue: number;
  conversionRate: number;
  averageTicketSize: number;
  activeEmployees: number;
}

export interface EmployeePerformance {
  employeeId: number;
  employeeName: string;
  dealerId: number;
  dealerName: string;
  totalLeads: number;
  convertedLeads: number;
  totalBookings: number;
  totalRevenue: number;
  conversionRate: number;
}

export interface InventoryReport {
  totalStock: number;
  availableStock: number;
  soldStock: number;
  stockByDealer: StockByDealer[];
  turnoverRate: number;
  lowStockAlerts: LowStockAlert[];
}

export interface StockByDealer {
  dealerId: number;
  dealerName: string;
  totalStock: number;
  availableStock: number;
  soldStock: number;
}

export interface LowStockAlert {
  masterCarId: number;
  make: string;
  model: string;
  variant: string;
  currentStock: number;
  threshold: number;
}

/**
 * Report Service
 * Handles all report-related API calls
 */
export const reportService = {
  /**
   * Get revenue report
   */
  getRevenueReport: async (params: ReportParams): Promise<RevenueReport> => {
    const response = await api.get<ApiResponse<RevenueReport>>(
      '/api/v1/dashboard/admin/revenue',
      { params }
    );
    return response.data.data;
  },

  /**
   * Get sales report
   */
  getSalesReport: async (params: ReportParams): Promise<SalesReport> => {
    const response = await api.get<ApiResponse<SalesReport>>(
      '/api/v1/dashboard/admin/sales',
      { params }
    );
    return response.data.data;
  },

  /**
   * Get dealer performance report
   */
  getDealerPerformance: async (params: ReportParams): Promise<DealerPerformance[]> => {
    const response = await api.get<ApiResponse<DealerPerformance[]>>(
      '/api/v1/dashboard/admin/dealer-performance',
      { params }
    );
    return response.data.data;
  },

  /**
   * Get employee performance report
   */
  getEmployeePerformance: async (params: ReportParams): Promise<EmployeePerformance[]> => {
    const response = await api.get<ApiResponse<EmployeePerformance[]>>(
      '/api/v1/dashboard/admin/employee-performance',
      { params }
    );
    return response.data.data;
  },

  /**
   * Get inventory report
   */
  getInventoryReport: async (params: ReportParams): Promise<InventoryReport> => {
    const response = await api.get<ApiResponse<InventoryReport>>(
      '/api/v1/dashboard/admin/inventory-report',
      { params }
    );
    return response.data.data;
  },

  /**
   * Export report to CSV
   */
  exportToCSV: async (reportType: string, params: ReportParams): Promise<Blob> => {
    const response = await api.get(
      `/api/v1/dashboard/admin/export/${reportType}`,
      { 
        params,
        responseType: 'blob'
      }
    );
    return response.data;
  },
};
