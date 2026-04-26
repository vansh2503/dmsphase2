import api from './api';
import { ApiResponse, AuthResponse, LoginRequest, RegisterDealerRequest } from '@/types';

export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/api/v1/auth/login', data);
    return response.data.data;
  },

  register: async (data: RegisterDealerRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/api/v1/auth/register', data);
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/api/v1/auth/logout');
  },

  logoutAll: async (): Promise<void> => {
    await api.post('/api/v1/auth/logout-all');
  },

  refreshToken: async (): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/api/v1/auth/refresh');
    return response.data.data;
  },
};
