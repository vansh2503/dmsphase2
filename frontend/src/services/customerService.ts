import api from './api';
import { ApiResponse, Customer, PageResponse, PaginationParams, CreateCustomerRequest } from '@/types';

// Admin Customer Service with enhanced features
export const adminCustomerService = {
  /**
   * Get all customers (unpaginated)
   */
  getAll: async (): Promise<Customer[]> => {
    const response = await api.get<ApiResponse<Customer[]>>('/api/v1/customers/all');
    return response.data.data;
  },

  /**
   * Get paginated customers with filters
   */
  getPaginated: async (params: {
    page?: number;
    size?: number;
    search?: string;
    dealerId?: number;
    employeeId?: number;
    isActive?: boolean;
  }): Promise<PageResponse<Customer>> => {
    const response = await api.get<ApiResponse<PageResponse<Customer>>>('/api/v1/customers', { params });
    return response.data.data;
  },

  /**
   * Advanced search: Name (required), Phone (optional)
   * For admin, we use the regular search and filter by dealer
   */
  advancedSearch: async (name: string, phone?: string): Promise<Customer[]> => {
    // First search by name
    const response = await api.get<ApiResponse<Customer[]>>('/api/v1/customers/search', {
      params: { name }
    });
    
    let results = response.data.data;
    
    // Filter by phone if provided
    if (phone) {
      results = results.filter(customer => 
        customer.phone.includes(phone) || 
        (customer.alternatePhone && customer.alternatePhone.includes(phone))
      );
    }
    
    return results;
  },

  /**
   * Get customer by ID
   */
  getById: async (id: number): Promise<Customer> => {
    const response = await api.get<ApiResponse<Customer>>(`/api/v1/customers/${id}`);
    return response.data.data;
  },

  /**
   * Get customer history (leads, bookings, test drives)
   * Note: This would need a backend endpoint, for now we'll fetch separately
   */
  getCustomerHistory: async (id: number): Promise<{
    customer: Customer;
    leads: any[];
    bookings: any[];
    testDrives: any[];
  }> => {
    // Get customer details
    const customer = await adminCustomerService.getById(id);
    
    // For now, return empty arrays - these would need separate API calls
    // In a real implementation, there would be a dedicated endpoint
    return {
      customer,
      leads: [],
      bookings: [],
      testDrives: []
    };
  },
};

// Regular customer service (for dealer/employee use)
export const customerService = {
  getAll: async (): Promise<Customer[]> => {
    const response = await api.get<ApiResponse<Customer[]>>('/api/v1/customers/all');
    return response.data.data;
  },

  getPaginated: async (params: PaginationParams): Promise<PageResponse<Customer>> => {
    const response = await api.get<ApiResponse<PageResponse<Customer>>>('/api/v1/customers', { params });
    return response.data.data;
  },

  getById: async (id: number): Promise<Customer> => {
    const response = await api.get<ApiResponse<Customer>>(`/api/v1/customers/${id}`);
    return response.data.data;
  },

  getByEmployee: async (employeeId: number): Promise<Customer[]> => {
    const response = await api.get<ApiResponse<Customer[]>>(`/api/v1/customers/employee/${employeeId}`);
    return response.data.data;
  },

  getUnassigned: async (): Promise<Customer[]> => {
    const response = await api.get<ApiResponse<Customer[]>>('/api/v1/customers/unassigned');
    return response.data.data;
  },

  search: async (name: string): Promise<Customer[]> => {
    const response = await api.get<ApiResponse<Customer[]>>('/api/v1/customers/search', { params: { name } });
    return response.data.data;
  },

  getByPhone: async (phone: string): Promise<Customer> => {
    const response = await api.get<ApiResponse<Customer>>(`/api/v1/customers/phone/${phone}`);
    return response.data.data;
  },

  create: async (data: CreateCustomerRequest, employeeId?: number): Promise<Customer> => {
    const params = employeeId ? { employeeId } : {};
    const response = await api.post<ApiResponse<Customer>>('/api/v1/customers', data, { params });
    return response.data.data;
  },

  update: async (id: number, data: CreateCustomerRequest): Promise<Customer> => {
    const response = await api.put<ApiResponse<Customer>>(`/api/v1/customers/${id}`, data);
    return response.data.data;
  },

  toggleStatus: async (id: number, isActive: boolean): Promise<Customer> => {
    const response = await api.patch<ApiResponse<Customer>>(`/api/v1/customers/${id}/status`, null, {
      params: { isActive }
    });
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/customers/${id}`);
  },

  getCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/customers/stats/count');
    return response.data.data;
  },
};
