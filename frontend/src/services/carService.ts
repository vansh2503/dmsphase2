import api from './api';
import { ApiResponse, DealerInventory, DealerAllocation, MasterCar, PageResponse, PaginationParams, CreateInventoryRequest, CreateMasterCarRequest, CarStatus, InventoryRequest } from '@/types';

// Master Cars (Admin only)
export const masterCarService = {
  getAll: async (): Promise<MasterCar[]> => {
    // Fetch all master cars by requesting a large page size
    const response = await api.get<ApiResponse<PageResponse<MasterCar>>>('/api/v1/admin/inventory/master-cars', { 
      params: { page: 0, size: 1000 } // Get up to 1000 cars
    });
    return response.data.data.content; // Return the content array from paginated response
  },

  getPaginated: async (params: { page?: number; size?: number; search?: string }): Promise<PageResponse<MasterCar>> => {
    const response = await api.get<ApiResponse<PageResponse<MasterCar>>>('/api/v1/admin/inventory/master-cars', { params });
    return response.data.data;
  },

  getById: async (id: number): Promise<MasterCar> => {
    const response = await api.get<ApiResponse<MasterCar>>(`/api/v1/admin/inventory/master-cars/${id}`);
    return response.data.data;
  },

  create: async (data: CreateMasterCarRequest): Promise<MasterCar> => {
    const response = await api.post<ApiResponse<MasterCar>>('/api/v1/admin/inventory/master-cars', data);
    return response.data.data;
  },

  update: async (id: number, data: Partial<CreateMasterCarRequest>): Promise<MasterCar> => {
    const response = await api.put<ApiResponse<MasterCar>>(`/api/v1/admin/inventory/master-cars/${id}`, data);
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/admin/inventory/master-cars/${id}`);
  },
};

// Dealer Inventory
export const inventoryService = {
  getAll: async (): Promise<DealerInventory[]> => {
    const response = await api.get<ApiResponse<DealerInventory[]>>('/api/v1/dealer/inventory/stock/all');
    return response.data.data;
  },

  getPaginated: async (params: PaginationParams): Promise<PageResponse<DealerInventory>> => {
    const response = await api.get<ApiResponse<PageResponse<DealerInventory>>>('/api/v1/dealer/inventory/stock', { params });
    return response.data.data;
  },

  getMasterCatalog: async (): Promise<MasterCar[]> => {
    const response = await api.get<ApiResponse<MasterCar[]>>('/api/v1/dealer/inventory/master-catalog');
    return response.data.data;
  },

  getById: async (id: number): Promise<DealerInventory> => {
    const response = await api.get<ApiResponse<DealerInventory>>(`/api/v1/dealer/inventory/${id}`);
    return response.data.data;
  },

  getAvailable: async (): Promise<DealerInventory[]> => {
    const response = await api.get<ApiResponse<DealerInventory[]>>('/api/v1/dealer/inventory/available');
    return response.data.data;
  },

  getByStatus: async (status: CarStatus): Promise<DealerInventory[]> => {
    const response = await api.get<ApiResponse<DealerInventory[]>>(`/api/v1/dealer/inventory/status/${status}`);
    return response.data.data;
  },

  search: async (keyword: string): Promise<DealerInventory[]> => {
    const response = await api.get<ApiResponse<DealerInventory[]>>('/api/v1/dealer/inventory/search', { params: { keyword } });
    return response.data.data;
  },

  create: async (data: CreateInventoryRequest): Promise<DealerInventory> => {
    const response = await api.post<ApiResponse<DealerInventory>>('/api/v1/dealer/inventory', data);
    return response.data.data;
  },

  update: async (id: number, data: Partial<CreateInventoryRequest>): Promise<DealerInventory> => {
    const response = await api.put<ApiResponse<DealerInventory>>(`/api/v1/dealer/inventory/${id}`, data);
    return response.data.data;
  },

  updateStatus: async (id: number, status: CarStatus): Promise<DealerInventory> => {
    const response = await api.patch<ApiResponse<DealerInventory>>(`/api/v1/dealer/inventory/${id}/status`, null, {
      params: { status },
    });
    return response.data.data;
  },

  updatePrice: async (id: number, price: number): Promise<DealerInventory> => {
    const response = await api.patch<ApiResponse<DealerInventory>>(`/api/v1/dealer/inventory/${id}/price`, null, {
      params: { price },
    });
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/dealer/inventory/${id}`);
  },

  getCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/dealer/inventory/stats/count');
    return response.data.data;
  },
};

// Unified car service export
export const carService = {
  getMasterCars: masterCarService.getAll,
  getAllInventory: async (): Promise<DealerInventory[]> => {
    // Admin endpoint to get all inventory across all dealers
    const response = await api.get<ApiResponse<DealerInventory[]>>('/api/v1/admin/inventory');
    return response.data.data;
  },
};

// Dealer Inventory Request Service
export const dealerInventoryRequestService = {
  /**
   * Get dealer's inventory requests with pagination
   */
  getRequests: async (params: { page?: number; size?: number }): Promise<PageResponse<InventoryRequest>> => {
    const response = await api.get<ApiResponse<PageResponse<InventoryRequest>>>('/api/v1/dealer/inventory/requests', { params });
    return response.data.data;
  },

  /**
   * Create new inventory request
   */
  createRequest: async (data: { masterCarId: number; quantity: number; notes?: string }): Promise<InventoryRequest> => {
    const response = await api.post<ApiResponse<InventoryRequest>>('/api/v1/dealer/inventory/request', data);
    return response.data.data;
  },

  /**
   * Resubmit rejected request
   */
  resubmitRequest: async (id: number, data: { masterCarId: number; quantity: number; notes?: string }): Promise<InventoryRequest> => {
    const response = await api.put<ApiResponse<InventoryRequest>>(`/api/v1/dealer/inventory/request/${id}`, data);
    return response.data.data;
  },
};

// Admin Inventory Request Service
export const adminInventoryRequestService = {
  getRequests: async (params: { page?: number; size?: number; dealerId?: number }): Promise<PageResponse<InventoryRequest>> => {
    const response = await api.get<ApiResponse<PageResponse<InventoryRequest>>>('/api/v1/admin/inventory/requests', { params });
    return response.data.data;
  },

  approveRequest: async (id: number, approvedQuantity: number, adminNotes?: string): Promise<InventoryRequest> => {
    const response = await api.post<ApiResponse<InventoryRequest>>(`/api/v1/admin/inventory/requests/${id}/process`, {
      status: 'APPROVED',
      approvedQuantity,
      adminNotes
    });
    return response.data.data;
  },

  rejectRequest: async (id: number, adminNotes: string): Promise<InventoryRequest> => {
    const response = await api.post<ApiResponse<InventoryRequest>>(`/api/v1/admin/inventory/requests/${id}/process`, {
      status: 'REJECTED',
      adminNotes
    });
    return response.data.data;
  },
};

// Admin Allocation Service
export const adminAllocationService = {
  /**
   * Get all allocations (dealer inventory across all dealers)
   */
  getAllocations: async (params: { page?: number; size?: number; dealerId?: number }): Promise<PageResponse<DealerAllocation>> => {
    const response = await api.get<ApiResponse<PageResponse<DealerAllocation>>>('/api/v1/admin/inventory/allocations', { params });
    return response.data.data;
  },

  /**
   * Allocate cars to a dealer
   */
  allocate: async (data: {
    dealerId: number;
    masterCarId: number;
    quantity: number;
    price: number;
    notes?: string;
  }): Promise<DealerAllocation> => {
    const response = await api.post<ApiResponse<DealerAllocation>>('/api/v1/admin/inventory/allocate', data);
    return response.data.data;
  },

  /**
   * Get allocation history for a dealer
   */
  getAllocationHistory: async (dealerId: number): Promise<DealerAllocation[]> => {
    const response = await api.get<ApiResponse<DealerAllocation[]>>(`/api/v1/admin/inventory/allocations/dealer/${dealerId}`);
    return response.data.data;
  },
};
