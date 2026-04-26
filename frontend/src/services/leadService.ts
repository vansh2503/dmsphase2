import api from './api';
import { ApiResponse, Lead, PageResponse, CreateLeadRequest, UpdateLeadRequest, LeadStatus } from '@/types';

export const leadService = {
  getAll: async (): Promise<Lead[]> => {
    const response = await api.get<ApiResponse<Lead[]>>('/api/v1/leads/all');
    return response.data.data;
  },

  getPaginated: async (params: { page?: number; size?: number; search?: string }): Promise<PageResponse<Lead>> => {
    const response = await api.get<ApiResponse<PageResponse<Lead>>>('/api/v1/leads', { params });
    return response.data.data;
  },

  getById: async (id: number): Promise<Lead> => {
    const response = await api.get<ApiResponse<Lead>>(`/api/v1/leads/${id}`);
    return response.data.data;
  },

  getByStatus: async (status: LeadStatus): Promise<Lead[]> => {
    const response = await api.get<ApiResponse<Lead[]>>(`/api/v1/leads/status/${status}`);
    return response.data.data;
  },

  getByEmployee: async (employeeId: number): Promise<Lead[]> => {
    const response = await api.get<ApiResponse<Lead[]>>(`/api/v1/leads/employee/${employeeId}`);
    return response.data.data;
  },

  getByCustomer: async (customerId: number): Promise<Lead[]> => {
    const response = await api.get<ApiResponse<Lead[]>>(`/api/v1/leads/customer/${customerId}`);
    return response.data.data;
  },

  create: async (data: CreateLeadRequest): Promise<Lead> => {
    const response = await api.post<ApiResponse<Lead>>('/api/v1/leads', data);
    return response.data.data;
  },

  update: async (id: number, data: UpdateLeadRequest): Promise<Lead> => {
    const response = await api.put<ApiResponse<Lead>>(`/api/v1/leads/${id}`, data);
    return response.data.data;
  },

  updateStatus: async (id: number, status: LeadStatus): Promise<Lead> => {
    const response = await api.patch<ApiResponse<Lead>>(`/api/v1/leads/${id}/status`, null, {
      params: { status },
    });
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/leads/${id}`);
  },

  getCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/leads/stats/count');
    return response.data.data;
  },
};

// Admin Lead Service with advanced search and filtering
export const adminLeadService = {
  ...leadService,
  
  advancedSearch: async (params: {
    customerName?: string;
    phone?: string;
    status?: LeadStatus;
    employeeId?: number;
    priority?: string;
  }): Promise<Lead[]> => {
    const response = await api.get<ApiResponse<Lead[]>>('/api/v1/leads/all', { params });
    // Client-side filtering since backend doesn't have specific admin search endpoint
    let results = response.data.data;
    
    if (params.customerName) {
      results = results.filter(lead => 
        lead.customerName?.toLowerCase().includes(params.customerName!.toLowerCase())
      );
    }
    
    if (params.phone) {
      results = results.filter(lead => 
        lead.customerName?.includes(params.phone!)
      );
    }
    
    if (params.status) {
      results = results.filter(lead => lead.status === params.status);
    }
    
    if (params.employeeId) {
      results = results.filter(lead => lead.employeeId === params.employeeId);
    }
    
    if (params.priority) {
      results = results.filter(lead => lead.priority === params.priority);
    }
    
    return results;
  },

  getMetrics: async (): Promise<{
    totalLeads: number;
    newLeads: number;
    qualifiedLeads: number;
    wonLeads: number;
    lostLeads: number;
    conversionRate: number;
  }> => {
    const leads = await leadService.getAll();
    const totalLeads = leads.length;
    const newLeads = leads.filter(l => l.status === 'NEW').length;
    const qualifiedLeads = leads.filter(l => l.status === 'QUALIFIED').length;
    const wonLeads = leads.filter(l => l.status === 'WON').length;
    const lostLeads = leads.filter(l => l.status === 'LOST').length;
    const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0;
    
    return {
      totalLeads,
      newLeads,
      qualifiedLeads,
      wonLeads,
      lostLeads,
      conversionRate,
    };
  },
};
