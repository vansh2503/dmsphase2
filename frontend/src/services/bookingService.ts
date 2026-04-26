import api from './api';
import { ApiResponse, Booking, PageResponse, CreateBookingRequest, UpdateBookingRequest, PaymentStatus, DeliveryStatus } from '@/types';

export const bookingService = {
  getAll: async (): Promise<Booking[]> => {
    const response = await api.get<ApiResponse<Booking[]>>('/api/v1/bookings/all');
    return response.data.data || [];
  },

  getPaginated: async (params: { page?: number; size?: number; search?: string }): Promise<PageResponse<Booking>> => {
    const response = await api.get<ApiResponse<PageResponse<Booking>>>('/api/v1/bookings', { params });
    return response.data.data;
  },

  getById: async (id: number): Promise<Booking> => {
    const response = await api.get<ApiResponse<Booking>>(`/api/v1/bookings/${id}`);
    return response.data.data;
  },

  getByPaymentStatus: async (status: PaymentStatus): Promise<Booking[]> => {
    const response = await api.get<ApiResponse<Booking[]>>(`/api/v1/bookings/payment-status/${status}`);
    return response.data.data;
  },

  getByDeliveryStatus: async (status: DeliveryStatus): Promise<Booking[]> => {
    const response = await api.get<ApiResponse<Booking[]>>(`/api/v1/bookings/delivery-status/${status}`);
    return response.data.data;
  },

  getByCustomer: async (customerId: number): Promise<Booking[]> => {
    const response = await api.get<ApiResponse<Booking[]>>(`/api/v1/bookings/customer/${customerId}`);
    return response.data.data;
  },

  create: async (data: CreateBookingRequest): Promise<Booking> => {
    const response = await api.post<ApiResponse<Booking>>('/api/v1/bookings', data);
    return response.data.data;
  },

  update: async (id: number, data: UpdateBookingRequest): Promise<Booking> => {
    const response = await api.put<ApiResponse<Booking>>(`/api/v1/bookings/${id}`, data);
    return response.data.data;
  },

  updatePaymentStatus: async (id: number, status: PaymentStatus): Promise<Booking> => {
    const response = await api.patch<ApiResponse<Booking>>(`/api/v1/bookings/${id}/payment-status`, null, {
      params: { status },
    });
    return response.data.data;
  },

  updateDeliveryStatus: async (id: number, status: DeliveryStatus): Promise<Booking> => {
    const response = await api.patch<ApiResponse<Booking>>(`/api/v1/bookings/${id}/delivery-status`, null, {
      params: { status },
    });
    return response.data.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/v1/bookings/${id}`);
  },

  getCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<number>>('/api/v1/bookings/stats/count');
    return response.data.data;
  },
};

// Admin Booking Service with advanced search and statistics
export const adminBookingService = {
  ...bookingService,
  
  advancedSearch: async (params: {
    customerName?: string;
    bookingNumber?: string;
    paymentStatus?: PaymentStatus;
    deliveryStatus?: DeliveryStatus;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<Booking[]> => {
    const response = await api.get<ApiResponse<Booking[]>>('/api/v1/bookings/all');
    let results = response.data.data;
    
    if (params.customerName) {
      results = results.filter(booking => 
        booking.customerName?.toLowerCase().includes(params.customerName!.toLowerCase())
      );
    }
    
    if (params.bookingNumber) {
      results = results.filter(booking => 
        booking.bookingNumber?.toLowerCase().includes(params.bookingNumber!.toLowerCase())
      );
    }
    
    if (params.paymentStatus) {
      results = results.filter(booking => booking.paymentStatus === params.paymentStatus);
    }
    
    if (params.deliveryStatus) {
      results = results.filter(booking => booking.deliveryStatus === params.deliveryStatus);
    }
    
    if (params.dateFrom) {
      results = results.filter(booking => 
        new Date(booking.bookingDate) >= new Date(params.dateFrom!)
      );
    }
    
    if (params.dateTo) {
      results = results.filter(booking => 
        new Date(booking.bookingDate) <= new Date(params.dateTo!)
      );
    }
    
    return results;
  },

  getStatistics: async (): Promise<{
    totalBookings: number;
    totalRevenue: number;
    pendingPayment: number;
    partialPayment: number;
    paidBookings: number;
    pendingDelivery: number;
    readyForDelivery: number;
    delivered: number;
  }> => {
    const bookings = await bookingService.getAll();
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, b) => sum + b.finalAmount, 0);
    const pendingPayment = bookings.filter(b => b.paymentStatus === 'PENDING').length;
    const partialPayment = bookings.filter(b => b.paymentStatus === 'PARTIAL').length;
    const paidBookings = bookings.filter(b => b.paymentStatus === 'PAID').length;
    const pendingDelivery = bookings.filter(b => b.deliveryStatus === 'PENDING').length;
    const readyForDelivery = bookings.filter(b => b.deliveryStatus === 'READY').length;
    const delivered = bookings.filter(b => b.deliveryStatus === 'DELIVERED').length;
    
    return {
      totalBookings,
      totalRevenue,
      pendingPayment,
      partialPayment,
      paidBookings,
      pendingDelivery,
      readyForDelivery,
      delivered,
    };
  },
};
