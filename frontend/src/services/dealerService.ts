import api from './api';
import { ApiResponse, Dealer, PageResponse, PaginationParams, RegisterDealerRequest } from '@/types';

export const dealerService = {
  getAll: async (): Promise<Dealer[]> => {
    const response = await api.get<ApiResponse<Dealer[]>>('/api/v1/dealers/all');
    // Normalize the response - backend returns "active" but we use "isActive"
    return response.data.data.map((dealer: any) => ({
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    }));
  },

  getPaginated: async (params: PaginationParams): Promise<PageResponse<Dealer>> => {
    const response = await api.get<ApiResponse<PageResponse<any>>>('/api/v1/dealers', { params });
    const pageData = response.data.data;
    
    // Normalize the dealers in the content array
    const normalizedContent = pageData.content.map((dealer: any) => ({
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    }));
    
    return {
      ...pageData,
      content: normalizedContent,
    };
  },

  getById: async (id: number): Promise<Dealer> => {
    const response = await api.get<ApiResponse<any>>(`/api/v1/dealers/${id}`);
    const dealer = response.data.data;
    return {
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    };
  },

  getByCity: async (city: string): Promise<Dealer[]> => {
    const response = await api.get<ApiResponse<Dealer[]>>(`/api/v1/dealers/city/${city}`);
    return response.data.data.map((dealer: any) => ({
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    }));
  },

  search: async (name: string): Promise<Dealer[]> => {
    const response = await api.get<ApiResponse<Dealer[]>>('/api/v1/dealers/search', { params: { name } });
    return response.data.data.map((dealer: any) => ({
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    }));
  },

  create: async (data: Partial<Dealer>): Promise<Dealer> => {
    const response = await api.post<ApiResponse<Dealer>>('/api/v1/dealers', data);
    return response.data.data;
  },

  register: async (data: RegisterDealerRequest): Promise<Dealer> => {
    const response = await api.post<ApiResponse<any>>('/api/v1/dealers', data);
    const dealer = response.data.data;
    return {
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    };
  },

  update: async (id: number, data: Partial<Dealer>): Promise<Dealer> => {
    const response = await api.put<ApiResponse<any>>(`/api/v1/dealers/${id}`, data);
    const dealer = response.data.data;
    return {
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    };
  },

  updateStatus: async (id: number, isActive: boolean): Promise<Dealer> => {
    const response = await api.patch<ApiResponse<any>>(`/api/v1/dealers/${id}/status`, null, {
      params: { isActive },
    });
    // Normalize the response - backend returns "active" but we use "isActive"
    const dealer = response.data.data;
    return {
      ...dealer,
      isActive: dealer.active !== undefined ? dealer.active : dealer.isActive,
    };
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/dealers/${id}`);
  },

  getCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/dealers/stats/count');
    return response.data.data;
  },

  getCounts: async (): Promise<{ total: number; active: number; inactive: number }> => {
    const response = await api.get<ApiResponse<{ total: number; active: number; inactive: number }>>('/api/v1/dealers/stats/counts');
    return response.data.data;
  },
};
