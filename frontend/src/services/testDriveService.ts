import api from './api';
import { ApiResponse, TestDrive, PageResponse, CreateTestDriveRequest, UpdateTestDriveRequest, TestDriveStatus } from '@/types';

export const testDriveService = {
  getAll: async (): Promise<TestDrive[]> => {
    const response = await api.get<ApiResponse<TestDrive[]>>('/api/v1/test-drives/all');
    return response.data.data;
  },

  getPaginated: async (params: { page?: number; size?: number; search?: string }): Promise<PageResponse<TestDrive>> => {
    const response = await api.get<ApiResponse<PageResponse<TestDrive>>>('/api/v1/test-drives', { params });
    return response.data.data;
  },

  getById: async (id: number): Promise<TestDrive> => {
    const response = await api.get<ApiResponse<TestDrive>>(`/api/v1/test-drives/${id}`);
    return response.data.data;
  },

  getByStatus: async (status: TestDriveStatus): Promise<TestDrive[]> => {
    const response = await api.get<ApiResponse<TestDrive[]>>(`/api/v1/test-drives/status/${status}`);
    return response.data.data;
  },

  getByCustomer: async (customerId: number): Promise<TestDrive[]> => {
    const response = await api.get<ApiResponse<TestDrive[]>>(`/api/v1/test-drives/customer/${customerId}`);
    return response.data.data;
  },

  getUpcoming: async (): Promise<TestDrive[]> => {
    const response = await api.get<ApiResponse<TestDrive[]>>('/api/v1/test-drives/upcoming');
    return response.data.data;
  },

  create: async (data: CreateTestDriveRequest): Promise<TestDrive> => {
    const response = await api.post<ApiResponse<TestDrive>>('/api/v1/test-drives', data);
    return response.data.data;
  },

  update: async (id: number, data: UpdateTestDriveRequest): Promise<TestDrive> => {
    const response = await api.put<ApiResponse<TestDrive>>(`/api/v1/test-drives/${id}`, data);
    return response.data.data;
  },

  updateStatus: async (id: number, status: TestDriveStatus): Promise<TestDrive> => {
    const response = await api.patch<ApiResponse<TestDrive>>(`/api/v1/test-drives/${id}/status`, null, {
      params: { status },
    });
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/test-drives/${id}`);
  },

  getCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/test-drives/stats/count');
    return response.data.data;
  },
};

// Admin Test Drive Service with advanced search and statistics
export const adminTestDriveService = {
  ...testDriveService,
  
  advancedSearch: async (params: {
    customerName?: string;
    phone?: string;
    dateFrom?: string;
    dateTo?: string;
    status?: TestDriveStatus;
  }): Promise<TestDrive[]> => {
    const response = await api.get<ApiResponse<TestDrive[]>>('/api/v1/test-drives/all');
    let results = response.data.data;
    
    if (params.customerName) {
      results = results.filter(td => 
        td.customerName?.toLowerCase().includes(params.customerName!.toLowerCase())
      );
    }
    
    if (params.phone) {
      results = results.filter(td => 
        td.customerName?.includes(params.phone!)
      );
    }
    
    if (params.status) {
      results = results.filter(td => td.status === params.status);
    }
    
    if (params.dateFrom) {
      results = results.filter(td => 
        new Date(td.scheduledDate) >= new Date(params.dateFrom!)
      );
    }
    
    if (params.dateTo) {
      results = results.filter(td => 
        new Date(td.scheduledDate) <= new Date(params.dateTo!)
      );
    }
    
    return results;
  },

  getStatistics: async (): Promise<{
    totalTestDrives: number;
    scheduled: number;
    completed: number;
    cancelled: number;
    noShow: number;
    completionRate: number;
    averageRating: number;
  }> => {
    const testDrives = await testDriveService.getAll();
    const totalTestDrives = testDrives.length;
    const scheduled = testDrives.filter(td => td.status === 'SCHEDULED').length;
    const completed = testDrives.filter(td => td.status === 'COMPLETED').length;
    const cancelled = testDrives.filter(td => td.status === 'CANCELLED').length;
    const noShow = testDrives.filter(td => td.status === 'NO_SHOW').length;
    
    const completionRate = totalTestDrives > 0 
      ? (completed / totalTestDrives) * 100 
      : 0;
    
    const ratingsSum = testDrives
      .filter(td => td.rating !== null && td.rating !== undefined)
      .reduce((sum, td) => sum + (td.rating || 0), 0);
    const ratingsCount = testDrives.filter(td => td.rating !== null && td.rating !== undefined).length;
    const averageRating = ratingsCount > 0 ? ratingsSum / ratingsCount : 0;
    
    return {
      totalTestDrives,
      scheduled,
      completed,
      cancelled,
      noShow,
      completionRate,
      averageRating,
    };
  },
};
