import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Pagination from '@/components/common/Pagination';
import { bookingService } from '@/services/bookingService';
import { Booking, PaymentStatus, DeliveryStatus } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { ShoppingCart, Search, Filter, Eye, Edit2, DollarSign, Truck } from 'lucide-react';

const searchSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  bookingNumber: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

const DealerBookings: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<PaymentStatus | undefined>();
  const [filterDeliveryStatus, setFilterDeliveryStatus] = useState<DeliveryStatus | undefined>();
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Booking[]>([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditPriceModal, setShowEditPriceModal] = useState(false);
  const [showUpdatePaymentModal, setShowUpdatePaymentModal] = useState(false);
  const [showUpdateDeliveryModal, setShowUpdateDeliveryModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const { data: bookingsPage, isLoading } = useQuery({
    queryKey: ['dealer-bookings', page, size, filterPaymentStatus, filterDeliveryStatus],
    queryFn: async () => {
      const allBookings = await bookingService.getAll();
      let filtered = allBookings;
      if (filterPaymentStatus) {
        filtered = filtered.filter(b => b.paymentStatus === filterPaymentStatus);
      }
      if (filterDeliveryStatus) {
        filtered = filtered.filter(b => b.deliveryStatus === filterDeliveryStatus);
      }
      const start = page * size;
      const end = start + size;
      return {
        content: filtered.slice(start, end),
        pageNumber: page,
        pageSize: size,
        totalElements: filtered.length,
        totalPages: Math.ceil(filtered.length / size),
        last: end >= filtered.length,
      };
    },
    enabled: !searchMode,
  });

  const { data: statistics } = useQuery({
    queryKey: ['dealer-booking-statistics'],
    queryFn: async () => {
      const bookings = await bookingService.getAll();
      return {
        totalBookings: bookings.length,
        pendingPayment: bookings.filter(b => b.paymentStatus === 'PENDING').length,
        paidBookings: bookings.filter(b => b.paymentStatus === 'PAID').length,
        delivered: bookings.filter(b => b.deliveryStatus === 'DELIVERED').length,
        totalRevenue: bookings.reduce((sum, b) => sum + b.finalAmount, 0),
      };
    },
  });

  const searchForm = useForm<SearchForm>({ resolver: zodResolver(searchSchema) });
  const editPriceForm = useForm<{ finalAmount: number }>();
  const updatePaymentForm = useForm<{ paymentStatus: PaymentStatus; transactionId: string }>();
  const updateDeliveryForm = useForm<{ deliveryStatus: DeliveryStatus; deliveryDate: string }>();

  const updateBookingMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => bookingService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dealer-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['dealer-booking-statistics'] });
      toast.success('Booking updated successfully');
      setShowEditPriceModal(false);
      setShowUpdatePaymentModal(false);
      setShowUpdateDeliveryModal(false);
      setSelectedBooking(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update booking');
    },
  });

  const handleSearch = async (data: SearchForm) => {
    try {
      const allBookings = await bookingService.getAll();
      let results = allBookings.filter(b => 
        b.customerName?.toLowerCase().includes(data.customerName.toLowerCase())
      );
      if (data.bookingNumber && data.bookingNumber.trim()) {
        const bookingNum = data.bookingNumber;
        results = results.filter(b => 
          b.bookingNumber.toLowerCase().includes(bookingNum.toLowerCase())
        );
      }
      setSearchResults(results);
      setSearchMode(true);
      const count = results.length;
      toast.success('Found ' + count + ' bookings');
    } catch {
      toast.error('Search failed');
    }
  };

  const handleUpdateDeliverySubmit = (data: any) => {
    if (selectedBooking) {
      if (data.deliveryStatus === 'DELIVERED' && selectedBooking.paymentStatus !== 'PAID') {
        toast.error('Cannot mark as delivered until payment is completed');
        return;
      }
      updateBookingMutation.mutate({ id: selectedBooking.id, data });
    }
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    const colors: Record<PaymentStatus, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PARTIAL: 'bg-orange-100 text-orange-800',
      PAID: 'bg-green-100 text-green-800',
      REFUNDED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getDeliveryStatusBadge = (status: DeliveryStatus) => {
    const colors: Record<DeliveryStatus, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      READY: 'bg-blue-100 text-blue-800',
      DELIVERED: 'bg-green-100 text-green-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const columns = [
    { header: 'Booking #', accessor: (row: Booking) => row.bookingNumber },
    { header: 'Customer', accessor: (row: Booking) => row.customerName || 'N/A' },
    { header: 'Car', accessor: (row: Booking) => row.carDetails || 'N/A' },
    { header: 'Amount', accessor: (row: Booking) => '₹' + row.finalAmount.toLocaleString() },
    {
      header: 'Payment',
      accessor: (row: Booking) => (
        <span className={'px-2 py-1 text-xs font-semibold rounded-full ' + getPaymentStatusBadge(row.paymentStatus)}>
          {row.paymentStatus}
        </span>
      ),
    },
    {
      header: 'Delivery',
      accessor: (row: Booking) => (
        <span className={'px-2 py-1 text-xs font-semibold rounded-full ' + getDeliveryStatusBadge(row.deliveryStatus)}>
          {row.deliveryStatus}
        </span>
      ),
    },
    { header: 'Date', accessor: (row: Booking) => new Date(row.bookingDate).toLocaleDateString() },
    {
      header: 'Actions',
      accessor: (row: Booking) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedBooking(row);
              setShowDetailsModal(true);
            }}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          {(row.paymentStatus === 'PENDING' || row.paymentStatus === 'PARTIAL') && (
            <button
              onClick={() => {
                setSelectedBooking(row);
                editPriceForm.reset({ finalAmount: row.finalAmount });
                setShowEditPriceModal(true);
              }}
              className="p-1 text-purple-600 hover:bg-purple-50 rounded"
              title="Edit Price"
            >
              <DollarSign size={16} />
            </button>
          )}
          <button
            onClick={() => {
              setSelectedBooking(row);
              updatePaymentForm.reset({
                paymentStatus: row.paymentStatus,
                transactionId: row.transactionId || '',
              });
              setShowUpdatePaymentModal(true);
            }}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Update Payment"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => {
              setSelectedBooking(row);
              updateDeliveryForm.reset({
                deliveryStatus: row.deliveryStatus,
                deliveryDate: row.deliveryDate || '',
              });
              setShowUpdateDeliveryModal(true);
            }}
            className="p-1 text-orange-600 hover:bg-orange-50 rounded"
            title="Update Delivery"
          >
            <Truck size={16} />
          </button>
        </div>
      ),
    },
  ];

  const displayData = searchMode ? searchResults : bookingsPage?.content || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShoppingCart className="text-blue-600" />
            Dealer Bookings
          </h1>
          <p className="text-gray-600">Manage your dealership bookings</p>
        </div>

        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Total Bookings</div>
              <div className="text-2xl font-bold text-gray-900">{statistics.totalBookings}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Pending Payment</div>
              <div className="text-2xl font-bold text-yellow-600">{statistics.pendingPayment}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Paid</div>
              <div className="text-2xl font-bold text-green-600">{statistics.paidBookings}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Delivered</div>
              <div className="text-2xl font-bold text-blue-600">{statistics.delivered}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-600">Total Revenue</div>
              <div className="text-2xl font-bold text-purple-600">
                ₹{statistics.totalRevenue.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search size={20} />
            Advanced Search
          </h3>
          <form onSubmit={searchForm.handleSubmit(handleSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                {...searchForm.register('customerName')}
                placeholder="Enter customer name"
                error={searchForm.formState.errors.customerName?.message}
                label="Customer Name"
                required
              />
              <Input
                {...searchForm.register('bookingNumber')}
                placeholder="Enter booking number"
                label="Booking Number (Optional)"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="primary">
                <Search size={18} />
                Search
              </Button>
              {searchMode && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setSearchMode(false);
                    setSearchResults([]);
                    searchForm.reset();
                  }}
                >
                  Clear Search
                </Button>
              )}
            </div>
          </form>
        </div>

        {!searchMode && (
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center gap-2 mb-3">
              <Filter size={20} className="text-gray-600" />
              <h3 className="font-semibold text-gray-900">Filters</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SelectNative
                label="Payment Status"
                value={filterPaymentStatus || ''}
                onChange={(e) => {
                  setFilterPaymentStatus((e.target.value as PaymentStatus) || undefined);
                  setPage(0);
                }}
              >
                <option value="">All Payment Status</option>
                <option value="PENDING">Pending</option>
                <option value="PARTIAL">Partial</option>
                <option value="PAID">Paid</option>
                <option value="REFUNDED">Refunded</option>
              </SelectNative>
              <SelectNative
                label="Delivery Status"
                value={filterDeliveryStatus || ''}
                onChange={(e) => {
                  setFilterDeliveryStatus((e.target.value as DeliveryStatus) || undefined);
                  setPage(0);
                }}
              >
                <option value="">All Delivery Status</option>
                <option value="PENDING">Pending</option>
                <option value="READY">Ready</option>
                <option value="DELIVERED">Delivered</option>
              </SelectNative>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setFilterPaymentStatus(undefined);
                    setFilterDeliveryStatus(undefined);
                    setPage(0);
                    setSearchMode(false);
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <Table data={displayData} columns={columns} isLoading={isLoading} />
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
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Booking #:</span>
                  <p className="font-medium">{selectedBooking.bookingNumber}</p>
                </div>
                <div>
                  <span className="text-gray-600">Customer:</span>
                  <p className="font-medium">{selectedBooking.customerName}</p>
                </div>
                <div>
                  <span className="text-gray-600">Car:</span>
                  <p className="font-medium">{selectedBooking.carDetails}</p>
                </div>
                <div>
                  <span className="text-gray-600">Amount:</span>
                  <p className="font-bold text-blue-600">
                    ₹{selectedBooking.finalAmount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Modal>

        <Modal
          isOpen={showEditPriceModal}
          onClose={() => {
            setShowEditPriceModal(false);
            setSelectedBooking(null);
          }}
          title="Edit Final Sale Amount"
          size="md"
        >
          <form
            onSubmit={editPriceForm.handleSubmit((data) =>
              selectedBooking && updateBookingMutation.mutate({ id: selectedBooking.id, data })
            )}
            className="space-y-4"
          >
            <Input
              label="Final Amount"
              type="number"
              step="0.01"
              {...editPriceForm.register('finalAmount', { valueAsNumber: true })}
              placeholder="Enter final amount"
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowEditPriceModal(false);
                  setSelectedBooking(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={updateBookingMutation.isPending}>
                {updateBookingMutation.isPending ? 'Updating...' : 'Update Price'}
              </Button>
            </div>
          </form>
        </Modal>

        <Modal
          isOpen={showUpdatePaymentModal}
          onClose={() => {
            setShowUpdatePaymentModal(false);
            setSelectedBooking(null);
          }}
          title="Update Payment Status"
          size="md"
        >
          <form
            onSubmit={updatePaymentForm.handleSubmit((data) =>
              selectedBooking && updateBookingMutation.mutate({ id: selectedBooking.id, data })
            )}
            className="space-y-4"
          >
            <SelectNative label="Payment Status" required {...updatePaymentForm.register('paymentStatus')}>
              <option value="PENDING">Pending</option>
              <option value="PARTIAL">Partial</option>
              <option value="PAID">Paid</option>
              <option value="REFUNDED">Refunded</option>
            </SelectNative>
            <Input
              label="Transaction ID"
              {...updatePaymentForm.register('transactionId')}
              placeholder="Enter transaction ID"
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowUpdatePaymentModal(false);
                  setSelectedBooking(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={updateBookingMutation.isPending}>
                {updateBookingMutation.isPending ? 'Updating...' : 'Update Payment'}
              </Button>
            </div>
          </form>
        </Modal>

        <Modal
          isOpen={showUpdateDeliveryModal}
          onClose={() => {
            setShowUpdateDeliveryModal(false);
            setSelectedBooking(null);
          }}
          title="Update Delivery Status"
          size="md"
        >
          <form onSubmit={updateDeliveryForm.handleSubmit(handleUpdateDeliverySubmit)} className="space-y-4">
            {selectedBooking && selectedBooking.paymentStatus !== 'PAID' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-yellow-800">
                  ⚠️ Payment status is <strong>{selectedBooking.paymentStatus}</strong>. Cannot mark as
                  DELIVERED until payment is PAID.
                </p>
              </div>
            )}
            <SelectNative label="Delivery Status" required {...updateDeliveryForm.register('deliveryStatus')}>
              <option value="PENDING">Pending</option>
              <option value="READY">Ready</option>
              <option value="DELIVERED" disabled={selectedBooking?.paymentStatus !== 'PAID'}>
                Delivered {selectedBooking?.paymentStatus !== 'PAID' ? '(Payment Required)' : ''}
              </option>
            </SelectNative>
            <Input label="Delivery Date" type="date" {...updateDeliveryForm.register('deliveryDate')} />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowUpdateDeliveryModal(false);
                  setSelectedBooking(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={updateBookingMutation.isPending}>
                {updateBookingMutation.isPending ? 'Updating...' : 'Update Delivery'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default DealerBookings;
