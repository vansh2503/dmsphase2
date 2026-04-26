import api from './api';
import { ApiResponse, DashboardStats } from '@/types';

export const dashboardService = {
  getAdminStats: async (): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>('/api/v1/dashboard/admin');
    return response.data.data;
  },

  getDealerStats: async (): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>('/api/v1/dashboard/dealer');
    return response.data.data;
  },

  getEmployeeStats: async (): Promise<DashboardStats> => {
    const response = await api.get<ApiResponse<DashboardStats>>('/api/v1/dashboard/employee');
    return response.data.data;
  },
};
