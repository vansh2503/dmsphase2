import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import { bookingService } from '@/services/bookingService';
import { Booking, PaymentStatus, DeliveryStatus } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { ShoppingCart, Search, Filter, Eye, Edit2, DollarSign } from 'lucide-react';
import Pagination from '@/components/common/Pagination';
import { queryKeys } from '@/utils/queryKeys';

// Search validation schema
const searchSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  bookingNumber: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

const EmployeeBookings: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<PaymentStatus | undefined>();
  const [filterDeliveryStatus, setFilterDeliveryStatus] = useState<DeliveryStatus | undefined>();
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Booking[]>([]);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showUpdateStatusModal, setShowUpdateStatusModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Fetch assigned bookings
  const { data: bookingsPage, isLoading } = useQuery({
    queryKey: ['employee-bookings', page, size, filterPaymentStatus, filterDeliveryStatus],
    queryFn: async () => {
      const allBookings = await bookingService.getAll();
      
      // Apply filters
      let filtered = allBookings;
      
      if (filterPaymentStatus) {
        filtered = filtered.filter(b => b.paymentStatus === filterPaymentStatus);
      }
      
      if (filterDeliveryStatus) {
        filtered = filtered.filter(b => b.deliveryStatus === filterDeliveryStatus);
      }
      
      // Client-side pagination
      const start = page * size;
      const end = start + size;
      const content = filtered.slice(start, end);
      
      return {
        content,
        pageNumber: page,
        pageSize: size,
        totalElements: filtered.length,
        totalPages: Math.ceil(filtered.length / size),
        last: end >= filtered.length,
      };
    },
    enabled: !searchMode,
  });

  // Fetch statistics
  const { data: statistics } = useQuery({
    queryKey: ['employee-booking-statistics'],
    queryFn: async () => {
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
  });

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Update status form
  const updateStatusForm = useForm<{
    paymentStatus: PaymentStatus;
    deliveryStatus: DeliveryStatus;
  }>();

  // Mutations
  const updatePaymentStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: PaymentStatus }) => 
      bookingService.updatePaymentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['employee-booking-statistics'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      toast.success('Payment status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update payment status');
    },
  });

  const updateDeliveryStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: DeliveryStatus }) => 
      bookingService.updateDeliveryStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['employee-booking-statistics'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      toast.success('Delivery status updated successfully');
      setShowUpdateStatusModal(false);
      setSelectedBooking(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update delivery status');
    },
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      const allBookings = await bookingService.getAll();
      
      // Filter by customer name
      let results = allBookings.filter(booking => 
        booking.customerName?.toLowerCase().includes(data.customerName.toLowerCase())
      );
      
      // Filter by booking number if provided
      if (data.bookingNumber) {
        results = results.filter(booking => 
          booking.bookingNumber?.toLowerCase().includes(data.bookingNumber!.toLowerCase())
        );
      }
      
      setSearchResults(results);
      setSearchMode(true);
      toast.success(`Found ${results.length} booking(s)`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Search failed');
    }
  };

  const handleClearSearch = () => {
    setSearchMode(false);
    setSearchResults([]);
    searchForm.reset();
  };

  const handleClearFilters = () => {
    setFilterPaymentStatus(undefined);
    setFilterDeliveryStatus(undefined);
    setPage(0);
    setSearchMode(false);
  };

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const handleUpdateStatus = (booking: Booking) => {
    setSelectedBooking(booking);
    updateStatusForm.reset({
      paymentStatus: booking.paymentStatus,
      deliveryStatus: booking.deliveryStatus,
    });
    setShowUpdateStatusModal(true);
  };

  const handleUpdateStatusSubmit = (data: any) => {
    if (selectedBooking) {
      // Update payment status
      if (data.paymentStatus !== selectedBooking.paymentStatus) {
        updatePaymentStatusMutation.mutate({ 
          id: selectedBooking.id, 
          status: data.paymentStatus 
        });
      }
      
      // Update delivery status
      if (data.deliveryStatus !== selectedBooking.deliveryStatus) {
        updateDeliveryStatusMutation.mutate({ 
          id: selectedBooking.id, 
          status: data.deliveryStatus 
        });
      }
    }
  };

  // Payment status badge helper
  const getPaymentStatusBadge = (status: PaymentStatus) => {
    const colors = {
      PENDING: 'bg-red-100 text-red-800',
      PARTIAL: 'bg-yellow-100 text-yellow-800',
      PAID: 'bg-green-100 text-green-800',
      REFUNDED: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Delivery status badge helper
  const getDeliveryStatusBadge = (status: DeliveryStatus) => {
    const colors = {
      PENDING: 'bg-gray-100 text-gray-800',
      READY: 'bg-blue-100 text-blue-800',
      DELIVERED: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Calculate payment breakdown
  const calculatePaymentBreakdown = (booking: Booking) => {
    const paidAmount = booking.paymentStatus === 'PAID' 
      ? booking.finalAmount 
      : booking.paymentStatus === 'PARTIAL'
      ? booking.bookingAmount
      : 0;
    const pendingAmount = booking.finalAmount - paidAmount;
    
    return { paidAmount, pendingAmount };
  };

  // Table columns
  const columns = [
    {
      header: 'Booking #',
      accessor: (row: Booking) => (
        <div>
          <div className="font-medium text-gray-900">{row.bookingNumber}</div>
          <div className="text-sm text-gray-700">{new Date(row.bookingDate).toLocaleDateString()}</div>
        </div>
      ),
    },
    {
      header: 'Customer',
      accessor: (row: Booking) => row.customerName || 'N/A',
    },
    {
      header: 'Car',
      accessor: (row: Booking) => row.carDetails || 'N/A',
    },
    {
      header: 'Amount',
      accessor: (row: Booking) => (
        <div>
          <div className="font-semibold text-gray-900">₹{row.finalAmount.toLocaleString()}</div>
          <div className="text-xs text-gray-700">Booking: ₹{row.bookingAmount.toLocaleString()}</div>
        </div>
      ),
    },
    {
      header: 'Payment',
      accessor: (row: Booking) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusBadge(row.paymentStatus)}`}>
          {row.paymentStatus}
        </span>
      ),
    },
    {
      header: 'Delivery',
      accessor: (row: Booking) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getDeliveryStatusBadge(row.deliveryStatus)}`}>
          {row.deliveryStatus}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: Booking) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewDetails(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleUpdateStatus(row)}
            className="p-1 text-purple-600 hover:bg-purple-50 rounded"
            title="Update Status"
          >
            <Edit2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const displayData = searchMode ? searchResults : bookingsPage?.content || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShoppingCart className="text-blue-600" />
            My Bookings
          </h1>
          <p className="text-gray-800">Track and manage your bookings</p>
        </div>

        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-4 col-span-1">
              <div className="text-sm text-gray-800">Total Bookings</div>
              <div className="text-2xl font-bold text-gray-900">{statistics.totalBookings}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4 col-span-1">
              <div className="text-sm text-gray-800">Total Revenue</div>
              <div className="text-2xl font-bold text-green-600 flex items-center gap-1">
                <DollarSign size={20} />
                ₹{(statistics.totalRevenue / 100000).toFixed(2)}L
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800 mb-2">Payment Status</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-800">Pending:</span>
                  <span className="font-semibold text-red-600">{statistics.pendingPayment}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-800">Partial:</span>
                  <span className="font-semibold text-yellow-600">{statistics.partialPayment}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-800">Paid:</span>
                  <span className="font-semibold text-green-600">{statistics.paidBookings}</span>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800 mb-2">Delivery Status</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-800">Pending:</span>
                  <span className="font-semibold text-gray-800">{statistics.pendingDelivery}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-800">Ready:</span>
                  <span className="font-semibold text-blue-600">{statistics.readyForDelivery}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-800">Delivered:</span>
                  <span className="font-semibold text-green-600">{statistics.delivered}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Advanced Search Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search size={20} />
            Search Bookings
          </h3>
          <form onSubmit={searchForm.handleSubmit(handleSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <Input
                  {...searchForm.register('customerName')}
                  placeholder="Enter customer name"
                  error={searchForm.formState.errors.customerName?.message}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Booking Number (Optional)
                </label>
                <Input
                  {...searchForm.register('bookingNumber')}
                  placeholder="Enter booking number"
                  error={searchForm.formState.errors.bookingNumber?.message}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="primary">
                <Search size={18} />
                Search
              </Button>
              {searchMode && (
                <Button type="button" variant="secondary" onClick={handleClearSearch}>
                  Clear Search
                </Button>
              )}
            </div>
          </form>
        </div>

        {/* Filter Panel */}
        {!searchMode && (
          <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter size={20} className="text-gray-800" />
            <h3 className="font-semibold text-gray-900">Filters</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Status
              </label>
              <SelectNative
                value={filterPaymentStatus || ''}
                onChange={(e) => {
                  const value = e.target.value as PaymentStatus | '';
                  setFilterPaymentStatus(value || undefined);
                  setPage(0);
                }}
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="PARTIAL">Partial</option>
                <option value="PAID">Paid</option>
                <option value="REFUNDED">Refunded</option>
              </SelectNative>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Delivery Status
              </label>
              <SelectNative
                value={filterDeliveryStatus || ''}
                onChange={(e) => {
                  const value = e.target.value as DeliveryStatus | '';
                  setFilterDeliveryStatus(value || undefined);
                  setPage(0);
                }}
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="READY">Ready</option>
                <option value="DELIVERED">Delivered</option>
              </SelectNative>
            </div>
            <div className="flex items-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleClearFilters}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-lg shadow">
          <Table data={displayData} columns={columns} isLoading={isLoading} />

          {/* Pagination */}
          {!searchMode && bookingsPage && (
            <Pagination
              currentPage={bookingsPage.pageNumber}
              totalPages={bookingsPage.totalPages}
              totalElements={bookingsPage.totalElements}
              pageSize={bookingsPage.pageSize}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          )}
        </div>

        {/* Booking Details Modal */}
        <Modal
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedBooking(null);
          }}
          title="Booking Details"
          size="lg"
        >
          {selectedBooking && (
            <div className="space-y-6">
              {/* Booking Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Booking Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Booking Number:</span>
                    <p className="font-medium">{selectedBooking.bookingNumber}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Booking Date:</span>
                    <p className="font-medium">{new Date(selectedBooking.bookingDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Customer:</span>
                    <p className="font-medium">{selectedBooking.customerName || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Car:</span>
                    <p className="font-medium">{selectedBooking.carDetails || 'N/A'}</p>
                  </div>
                  {selectedBooking.deliveryDate && (
                    <div>
                      <span className="text-gray-800">Delivery Date:</span>
                      <p className="font-medium">{new Date(selectedBooking.deliveryDate).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Breakdown */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Payment Breakdown</h4>
                <div className="bg-gray-50 p-4 rounded space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-800">Total Amount:</span>
                    <span className="font-medium">₹{selectedBooking.totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-800">Discount:</span>
                    <span className="font-medium text-red-600">-₹{selectedBooking.discountAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-800">Tax:</span>
                    <span className="font-medium">+₹{selectedBooking.taxAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold text-gray-900">Final Amount:</span>
                    <span className="font-bold text-lg">₹{selectedBooking.finalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-800">Booking Amount Paid:</span>
                    <span className="font-medium text-green-600">₹{selectedBooking.bookingAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-800">Pending Amount:</span>
                    <span className="font-medium text-red-600">
                      ₹{calculatePaymentBreakdown(selectedBooking).pendingAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Status Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Payment Status:</span>
                    <p className="mt-1">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusBadge(selectedBooking.paymentStatus)}`}>
                        {selectedBooking.paymentStatus}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Delivery Status:</span>
                    <p className="mt-1">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getDeliveryStatusBadge(selectedBooking.deliveryStatus)}`}>
                        {selectedBooking.deliveryStatus}
                      </span>
                    </p>
                  </div>
                  {selectedBooking.paymentMode && (
                    <div>
                      <span className="text-gray-800">Payment Mode:</span>
                      <p className="font-medium">{selectedBooking.paymentMode.replace('_', ' ')}</p>
                    </div>
                  )}
                  {selectedBooking.transactionId && (
                    <div>
                      <span className="text-gray-800">Transaction ID:</span>
                      <p className="font-medium">{selectedBooking.transactionId}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {selectedBooking.notes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedBooking.notes}</p>
                </div>
              )}

              {/* Employee Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> As an employee, you can update payment and delivery status but cannot modify the final sale amount. Contact your dealer for pricing changes.
                </p>
              </div>
            </div>
          )}
        </Modal>

        {/* Update Status Modal */}
        <Modal
          isOpen={showUpdateStatusModal}
          onClose={() => {
            setShowUpdateStatusModal(false);
            setSelectedBooking(null);
          }}
          title="Update Booking Status"
          size="md"
        >
          <form onSubmit={updateStatusForm.handleSubmit(handleUpdateStatusSubmit)} className="space-y-4">
            <SelectNative
              label="Payment Status"
              required
              {...updateStatusForm.register('paymentStatus')}
            >
              <option value="PENDING">Pending</option>
              <option value="PARTIAL">Partial</option>
              <option value="PAID">Paid</option>
              <option value="REFUNDED">Refunded</option>
            </SelectNative>

            <SelectNative
              label="Delivery Status"
              required
              {...updateStatusForm.register('deliveryStatus')}
            >
              <option value="PENDING">Pending</option>
              <option value="READY">Ready</option>
              <option value="DELIVERED">Delivered</option>
            </SelectNative>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowUpdateStatusModal(false);
                  setSelectedBooking(null);
                }}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="primary" 
                disabled={updatePaymentStatusMutation.isPending || updateDeliveryStatusMutation.isPending}
              >
                {(updatePaymentStatusMutation.isPending || updateDeliveryStatusMutation.isPending) 
                  ? 'Updating...' 
                  : 'Update Status'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default EmployeeBookings;
