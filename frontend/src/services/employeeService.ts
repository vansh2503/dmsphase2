import api from './api';
import { ApiResponse, Employee, PageResponse, PaginationParams, CreateEmployeeRequest, UpdateEmployeeRequest } from '@/types';

// Admin Employee Service
export const adminEmployeeService = {
  getAll: async (params?: { dealerId?: number; search?: string; active?: boolean } & PaginationParams): Promise<PageResponse<Employee>> => {
    // Filter out undefined values to prevent sending them as query params
    const cleanParams = params ? Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== undefined)
    ) : {};
    const response = await api.get<ApiResponse<PageResponse<Employee>>>('/api/v1/admin/employees', { params: cleanParams });
    return response.data.data;
  },

  advancedSearch: async (name: string, dealerId: number, email?: string): Promise<Employee[]> => {
    const response = await api.get<ApiResponse<Employee[]>>('/api/v1/admin/employees/search', {
      params: { name, dealerId, email },
    });
    return response.data.data;
  },

  getById: async (id: number): Promise<Employee> => {
    const response = await api.get<ApiResponse<Employee>>(`/api/v1/admin/employees/${id}`);
    return response.data.data;
  },

  create: async (data: CreateEmployeeRequest): Promise<Employee> => {
    const response = await api.post<ApiResponse<Employee>>('/api/v1/admin/employees', data);
    return response.data.data;
  },

  update: async (id: number, data: UpdateEmployeeRequest): Promise<Employee> => {
    const response = await api.put<ApiResponse<Employee>>(`/api/v1/admin/employees/${id}`, data);
    return response.data.data;
  },

  reassign: async (id: number, newDealerId: number): Promise<Employee> => {
    const response = await api.patch<ApiResponse<Employee>>(`/api/v1/admin/employees/${id}/reassign`, null, {
      params: { newDealerId },
    });
    return response.data.data;
  },

  toggleStatus: async (id: number, isActive: boolean): Promise<Employee> => {
    const response = await api.patch<ApiResponse<Employee>>(`/api/v1/admin/employees/${id}/status`, null, {
      params: { isActive },
    });
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/admin/employees/${id}`);
  },

  getCount: async (dealerId?: number): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/admin/employees/stats/count', {
      params: { dealerId },
    });
    return response.data.data;
  },

  // Role management
  updateRoles: async (id: number, roles: string[]): Promise<Employee> => {
    const response = await api.put<ApiResponse<Employee>>(`/api/v1/admin/employees/${id}/roles`, roles);
    return response.data.data;
  },

  addRole: async (id: number, role: string): Promise<Employee> => {
    const response = await api.post<ApiResponse<Employee>>(`/api/v1/admin/employees/${id}/roles`, null, {
      params: { role },
    });
    return response.data.data;
  },

  removeRole: async (id: number, role: string): Promise<Employee> => {
    const response = await api.delete<ApiResponse<Employee>>(`/api/v1/admin/employees/${id}/roles`, {
      params: { role },
    });
    return response.data.data;
  },
};

// Dealer Employee Service (existing)
export const employeeService = {
  getAll: async (): Promise<Employee[]> => {
    const response = await api.get<ApiResponse<Employee[]>>('/api/v1/employees/all');
    return response.data.data;
  },

  getPaginated: async (params: PaginationParams): Promise<PageResponse<Employee>> => {
    const response = await api.get<ApiResponse<PageResponse<Employee>>>('/api/v1/employees', { params });
    return response.data.data;
  },

  getById: async (id: number): Promise<Employee> => {
    const response = await api.get<ApiResponse<Employee>>(`/api/v1/employees/${id}`);
    return response.data.data;
  },

  getActive: async (): Promise<Employee[]> => {
    const response = await api.get<ApiResponse<Employee[]>>('/api/v1/employees/active');
    return response.data.data;
  },

  search: async (name: string): Promise<Employee[]> => {
    const response = await api.get<ApiResponse<Employee[]>>('/api/v1/employees/search', { params: { name } });
    return response.data.data;
  },

  create: async (data: CreateEmployeeRequest): Promise<Employee> => {
    const response = await api.post<ApiResponse<Employee>>('/api/v1/employees', data);
    return response.data.data;
  },

  update: async (id: number, data: UpdateEmployeeRequest): Promise<Employee> => {
    const response = await api.put<ApiResponse<Employee>>(`/api/v1/employees/${id}`, data);
    return response.data.data;
  },

  toggleStatus: async (id: number, isActive: boolean): Promise<Employee> => {
    const response = await api.patch<ApiResponse<Employee>>(`/api/v1/employees/${id}/status`, null, {
      params: { isActive },
    });
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/employees/${id}`);
  },

  getCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/employees/stats/count');
    return response.data.data;
  },

  // Role management
  updateRoles: async (id: number, roles: string[]): Promise<Employee> => {
    const response = await api.put<ApiResponse<Employee>>(`/api/v1/employees/${id}/roles`, roles);
    return response.data.data;
  },

  addRole: async (id: number, role: string): Promise<Employee> => {
    const response = await api.post<ApiResponse<Employee>>(`/api/v1/employees/${id}/roles`, null, {
      params: { role },
    });
    return response.data.data;
  },

  removeRole: async (id: number, role: string): Promise<Employee> => {
    const response = await api.delete<ApiResponse<Employee>>(`/api/v1/employees/${id}/roles`, {
      params: { role },
    });
    return response.data.data;
  },
};
