import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import { inventoryService, masterCarService, dealerInventoryRequestService } from '@/services/carService';
import { DealerInventory, InventoryRequest } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { Package, Plus, Eye, ChevronLeft, ChevronRight, FileText, ShoppingCart } from 'lucide-react';
import { queryKeys } from '@/utils/queryKeys';

// Request form validation schema
const requestSchema = z.object({
  masterCarId: z.number().min(1, 'Please select a car'),
  quantity: z.number().min(1, 'Quantity must be at least 1').max(100, 'Quantity cannot exceed 100'),
  notes: z.string().optional(),
});

type RequestForm = z.infer<typeof requestSchema>;

const DealerInventoryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'inventory' | 'requests'>('inventory');
  const [page, setPage] = useState(0);
  const [requestsPage, setRequestsPage] = useState(0);
  const [size] = useState(10);
  
  // Modals
  const [showInventoryDetailsModal, setShowInventoryDetailsModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showRequestDetailsModal, setShowRequestDetailsModal] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState<DealerInventory | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<InventoryRequest | null>(null);

  // Fetch dealer inventory
  const { data: inventoryPage, isLoading: inventoryLoading } = useQuery({
    queryKey: queryKeys.inventory.list({ page, size }),
    queryFn: () => inventoryService.getPaginated({ page, size }),
    enabled: activeTab === 'inventory',
  });

  // Fetch master cars for request form
  const { data: masterCars = [] } = useQuery({
    queryKey: queryKeys.masterCars.all,
    queryFn: inventoryService.getMasterCatalog,
  });

  // Fetch inventory requests
  const { data: requestsPageData, isLoading: requestsLoading } = useQuery({
    queryKey: queryKeys.inventoryRequests.list({ page: requestsPage, size }),
    queryFn: () => dealerInventoryRequestService.getRequests({ page: requestsPage, size }),
    enabled: activeTab === 'requests',
  });

  // Request form
  const requestForm = useForm<RequestForm>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      quantity: 1,
    },
  });

  // Mutations
  const markAsSoldMutation = useMutation({
    mutationFn: (id: number) => inventoryService.updateStatus(id, 'SOLD' as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
      toast.success('Vehicle marked as sold');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });

  const createRequestMutation = useMutation({
    mutationFn: dealerInventoryRequestService.createRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventoryRequests.all });
      toast.success('Inventory request submitted successfully');
      setShowRequestModal(false);
      requestForm.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create request');
    },
  });

  // Handlers
  const handleViewInventoryDetails = (inventory: DealerInventory) => {
    setSelectedInventory(inventory);
    setShowInventoryDetailsModal(true);
  };

  const handleMarkAsSold = (inventory: DealerInventory) => {
    if (window.confirm(`Are you sure you want to mark ${inventory.make} ${inventory.model} as sold?`)) {
      markAsSoldMutation.mutate(inventory.id);
    }
  };

  const handleViewRequestDetails = (request: InventoryRequest) => {
    setSelectedRequest(request);
    setShowRequestDetailsModal(true);
  };

  const handleCreateRequest = (data: RequestForm) => {
    createRequestMutation.mutate(data);
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    const colors = {
      AVAILABLE: 'bg-green-100 text-green-800',
      SOLD: 'bg-gray-100 text-gray-800',
      RESERVED: 'bg-yellow-100 text-yellow-800',
      IN_TRANSIT: 'bg-blue-100 text-blue-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getRequestStatusBadge = (status: string) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Inventory table columns
  const inventoryColumns = [
    {
      header: 'Vehicle',
      accessor: (row: DealerInventory) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.make} {row.model}
          </div>
          <div className="text-sm text-gray-700">{row.variant}</div>
        </div>
      ),
    },
    {
      header: 'Year',
      accessor: 'year' as keyof DealerInventory,
    },
    {
      header: 'Color',
      accessor: 'color' as keyof DealerInventory,
    },
    {
      header: 'VIN',
      accessor: (row: DealerInventory) => (
        <span className="text-xs font-mono">{row.vinNumber}</span>
      ),
    },
    {
      header: 'Price',
      accessor: (row: DealerInventory) => `₹${(row.price || 0).toLocaleString()}`,
    },
    {
      header: 'Status',
      accessor: (row: DealerInventory) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(row.status)}`}>
          {row.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: DealerInventory) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewInventoryDetails(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          {row.status === 'AVAILABLE' && (
            <button
              onClick={() => handleMarkAsSold(row)}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
              title="Mark as Sold"
            >
              <ShoppingCart size={16} />
            </button>
          )}
        </div>
      ),
    },
  ];

  // Requests table columns
  const requestsColumns = [
    {
      header: 'Request ID',
      accessor: (row: InventoryRequest) => `#${row.id}`,
    },
    {
      header: 'Vehicle',
      accessor: (row: InventoryRequest) => (
        <div>
          <div className="font-medium text-gray-900">{row.carName}</div>
          <div className="text-sm text-gray-700">{row.carVariant}</div>
        </div>
      ),
    },
    {
      header: 'Requested Qty',
      accessor: 'requestedQuantity' as keyof InventoryRequest,
    },
    {
      header: 'Approved Qty',
      accessor: (row: InventoryRequest) => row.approvedQuantity || '-',
    },
    {
      header: 'Status',
      accessor: (row: InventoryRequest) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRequestStatusBadge(row.status)}`}>
          {row.status}
        </span>
      ),
    },
    {
      header: 'Requested Date',
      accessor: (row: InventoryRequest) => new Date(row.requestedDate).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row: InventoryRequest) => (
        <button
          onClick={() => handleViewRequestDetails(row)}
          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
          title="View Details"
        >
          <Eye size={16} />
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="text-blue-600" />
              Inventory Management
            </h1>
            <p className="text-gray-800">Manage your vehicle inventory and requests</p>
          </div>
          {activeTab === 'requests' && (
            <Button variant="primary" onClick={() => setShowRequestModal(true)}>
              <Plus size={20} />
              Create Request
            </Button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => {
                  setActiveTab('inventory');
                  setPage(0);
                }}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'inventory'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-700 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Package size={18} />
                  Assigned Inventory
                </div>
              </button>
              <button
                onClick={() => {
                  setActiveTab('requests');
                  setRequestsPage(0);
                }}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'requests'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-700 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText size={18} />
                  My Requests
                </div>
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'inventory' && (
              <div className="space-y-4">
                <Table 
                  data={inventoryPage?.content || []} 
                  columns={inventoryColumns} 
                  isLoading={inventoryLoading}
                />

                {/* Pagination */}
                {inventoryPage && inventoryPage.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-700">
                      Showing page {page + 1} of {inventoryPage.totalPages} ({inventoryPage.totalElements} total)
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(page - 1)}
                        disabled={page === 0}
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(page + 1)}
                        disabled={page >= inventoryPage.totalPages - 1}
                      >
                        Next
                        <ChevronRight size={16} />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'requests' && (
              <div className="space-y-4">
                <Table 
                  data={requestsPageData?.content || []} 
                  columns={requestsColumns} 
                  isLoading={requestsLoading}
                />

                {/* Pagination */}
                {requestsPageData && requestsPageData.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-gray-700">
                      Showing page {requestsPage + 1} of {requestsPageData.totalPages} ({requestsPageData.totalElements} total)
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRequestsPage(requestsPage - 1)}
                        disabled={requestsPage === 0}
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRequestsPage(requestsPage + 1)}
                        disabled={requestsPage >= requestsPageData.totalPages - 1}
                      >
                        Next
                        <ChevronRight size={16} />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Inventory Details Modal */}
        <Modal
          isOpen={showInventoryDetailsModal}
          onClose={() => {
            setShowInventoryDetailsModal(false);
            setSelectedInventory(null);
          }}
          title="Vehicle Details"
        >
          {selectedInventory && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Vehicle Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Make/Model:</span>
                    <p className="font-medium">{selectedInventory.make} {selectedInventory.model}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Variant:</span>
                    <p className="font-medium">{selectedInventory.variant}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Year:</span>
                    <p className="font-medium">{selectedInventory.year}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Color:</span>
                    <p className="font-medium">{selectedInventory.color}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">VIN:</span>
                    <p className="font-medium font-mono text-xs">{selectedInventory.vinNumber}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Price:</span>
                    <p className="font-medium">₹{(selectedInventory.price || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Mileage:</span>
                    <p className="font-medium">{selectedInventory.mileage} km/l</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Condition:</span>
                    <p className="font-medium">{selectedInventory.conditionType}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Status:</span>
                    <p>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(selectedInventory.status)}`}>
                        {selectedInventory.status}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {selectedInventory.description && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedInventory.description}</p>
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* Create Request Modal */}
        <Modal
          isOpen={showRequestModal}
          onClose={() => {
            setShowRequestModal(false);
            requestForm.reset();
          }}
          title="Create Inventory Request"
          size="md"
        >
          <form onSubmit={requestForm.handleSubmit(handleCreateRequest)} className="space-y-4">
            <SelectNative
              label="Select Vehicle"
              required
              {...requestForm.register('masterCarId', { valueAsNumber: true })}
              error={requestForm.formState.errors.masterCarId?.message}
            >
              <option value="">Choose a vehicle</option>
              {masterCars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.make} {car.model} {car.variant} - ₹{car.basePrice.toLocaleString()}
                </option>
              ))}
            </SelectNative>

            <Input
              label="Quantity"
              type="number"
              required
              min={1}
              max={100}
              {...requestForm.register('quantity', { valueAsNumber: true })}
              error={requestForm.formState.errors.quantity?.message}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                {...requestForm.register('notes')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Add any additional notes..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowRequestModal(false);
                  requestForm.reset();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={createRequestMutation.isPending}>
                {createRequestMutation.isPending ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Request Details Modal */}
        <Modal
          isOpen={showRequestDetailsModal}
          onClose={() => {
            setShowRequestDetailsModal(false);
            setSelectedRequest(null);
          }}
          title="Request Details"
        >
          {selectedRequest && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Request Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Request ID:</span>
                    <p className="font-medium">#{selectedRequest.id}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Status:</span>
                    <p>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRequestStatusBadge(selectedRequest.status)}`}>
                        {selectedRequest.status}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Vehicle:</span>
                    <p className="font-medium">{selectedRequest.carName}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Variant:</span>
                    <p className="font-medium">{selectedRequest.carVariant}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Requested Quantity:</span>
                    <p className="font-medium">{selectedRequest.requestedQuantity}</p>
                  </div>
                  {selectedRequest.approvedQuantity && (
                    <div>
                      <span className="text-gray-800">Approved Quantity:</span>
                      <p className="font-medium text-green-600">{selectedRequest.approvedQuantity}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-800">Requested Date:</span>
                    <p className="font-medium">{new Date(selectedRequest.requestedDate).toLocaleDateString()}</p>
                  </div>
                  {selectedRequest.processedDate && (
                    <div>
                      <span className="text-gray-800">Processed Date:</span>
                      <p className="font-medium">{new Date(selectedRequest.processedDate).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>

              {selectedRequest.dealerNotes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Dealer Notes</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedRequest.dealerNotes}</p>
                </div>
              )}

              {selectedRequest.adminNotes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Admin Response</h4>
                  <p className={`text-sm p-3 rounded ${
                    selectedRequest.status === 'APPROVED' 
                      ? 'text-green-700 bg-green-50' 
                      : 'text-red-700 bg-red-50'
                  }`}>
                    {selectedRequest.adminNotes}
                  </p>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default DealerInventoryPage;
