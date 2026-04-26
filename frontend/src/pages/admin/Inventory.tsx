import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Package, FileText, Plus, Edit2, Trash2, Check, X, ChevronLeft, ChevronRight, Truck } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Modal from '@/components/common/Modal';
import DealerAllocationTab from '@/components/admin/DealerAllocationTab';
import { masterCarService, adminInventoryRequestService, adminAllocationService } from '@/services/carService';
import { dealerService } from '@/services/dealerService';
import { MasterCar, InventoryRequest } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { queryKeys } from '@/utils/queryKeys';

// Add Car Schema
const addCarSchema = z.object({
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  variant: z.string().min(1, 'Variant is required'),
  year: z.number().min(2000).max(new Date().getFullYear() + 1),
  fuelType: z.enum(['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID', 'CNG']),
  transmission: z.enum(['MANUAL', 'AUTOMATIC', 'CVT', 'DCT']),
  basePrice: z.number().min(0, 'Price must be positive'),
  totalStock: z.number().min(0, 'Stock must be non-negative').default(0),
});

type AddCarForm = z.infer<typeof addCarSchema>;

type TabType = 'catalog' | 'allocation' | 'requests';

const AdminInventory: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>('catalog');
  
  // Master Catalog State
  const [catalogPage, setCatalogPage] = useState(0);
  const [catalogSize] = useState(10);
  const [catalogSearch, setCatalogSearch] = useState('');
  
  // Requests State
  const [requestsPage, setRequestsPage] = useState(0);
  const [requestsSize] = useState(10);
  const [filterDealerId, setFilterDealerId] = useState<number | undefined>();
  
  // Modals
  const [showAddCarModal, setShowAddCarModal] = useState(false);
  const [showEditCarModal, setShowEditCarModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedCar, setSelectedCar] = useState<MasterCar | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<InventoryRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Fetch dealers for filter
  const { data: dealers = [] } = useQuery({
    queryKey: queryKeys.dealers.all,
    queryFn: dealerService.getAll,
  });

  // Fetch master cars with pagination
  const { data: masterCarsData, isLoading: loadingCatalog, error: catalogError } = useQuery({
    queryKey: ['master-cars', catalogPage, catalogSize, catalogSearch],
    queryFn: () => masterCarService.getPaginated({ page: catalogPage, size: catalogSize, search: catalogSearch }),
    enabled: activeTab === 'catalog',
  });

  // Debug: Log the data
  React.useEffect(() => {
    if (masterCarsData) {
      // Master cars data loaded successfully
    }
  }, [masterCarsData]);

  // Fetch inventory requests
  const { data: requestsData, isLoading: loadingRequests, error: requestsError } = useQuery({
    queryKey: ['inventory-requests', requestsPage, requestsSize, filterDealerId],
    queryFn: () => adminInventoryRequestService.getRequests({ 
      page: requestsPage, 
      size: requestsSize, 
      dealerId: filterDealerId 
    }),
    enabled: activeTab === 'requests',
  });

  // Show errors
  if (catalogError) {
    console.error('Catalog error:', catalogError);
  }
  if (requestsError) {
    console.error('Requests error:', requestsError);
  }

  // Add Car Form
  const addCarForm = useForm<AddCarForm>({
    resolver: zodResolver(addCarSchema),
    defaultValues: {
      totalStock: 0,
    },
  });

  // Edit Car Form
  const editCarForm = useForm<AddCarForm>({
    resolver: zodResolver(addCarSchema),
  });

  // Mutations
  const addCarMutation = useMutation({
    mutationFn: masterCarService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['master-cars'] });
      toast.success('Car added to catalog successfully');
      setShowAddCarModal(false);
      addCarForm.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add car');
    },
  });

  const editCarMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<AddCarForm> }) =>
      masterCarService.update(id, data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['master-cars'] });
      toast.success('Car updated successfully');
      setShowEditCarModal(false);
      setSelectedCar(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update car');
    },
  });

  const deleteCarMutation = useMutation({
    mutationFn: masterCarService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['master-cars'] });
      toast.success('Car deleted successfully');
      setShowDeleteConfirm(false);
      setSelectedCar(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete car');
    },
  });

  const approveRequestMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      adminInventoryRequestService.approveRequest(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-requests'] });
      queryClient.invalidateQueries({ queryKey: ['master-cars'] });
      toast.success('Request approved successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to approve request');
    },
  });

  const rejectRequestMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      adminInventoryRequestService.rejectRequest(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-requests'] });
      toast.success('Request rejected');
      setShowRejectModal(false);
      setSelectedRequest(null);
      setRejectReason('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reject request');
    },
  });

  // Handlers
  const handleAddCar = (data: AddCarForm) => {
    addCarMutation.mutate(data as any);
  };

  const handleEditCar = (data: AddCarForm) => {
    if (selectedCar) {
      editCarMutation.mutate({ id: selectedCar.id, data });
    }
  };

  const handleDeleteCar = () => {
    if (selectedCar) {
      deleteCarMutation.mutate(selectedCar.id);
    }
  };

  const handleApproveRequest = (request: InventoryRequest) => {
    approveRequestMutation.mutate({ id: request.id, quantity: request.requestedQuantity || request.quantity });
  };

  const handleRejectRequest = () => {
    if (selectedRequest && rejectReason.trim()) {
      rejectRequestMutation.mutate({ id: selectedRequest.id, reason: rejectReason });
    } else {
      toast.error('Please provide a reason for rejection');
    }
  };

  const openEditModal = (car: MasterCar) => {
    setSelectedCar(car);
    editCarForm.reset({
      make: car.make,
      model: car.model,
      variant: car.variant,
      year: car.year,
      fuelType: car.fuelType,
      transmission: car.transmission,
      basePrice: car.basePrice,
      totalStock: car.totalStock || car.globalStock,
    });
    setShowEditCarModal(true);
  };

  const openDeleteConfirm = (car: MasterCar) => {
    setSelectedCar(car);
    setShowDeleteConfirm(true);
  };

  const openRejectModal = (request: InventoryRequest) => {
    setSelectedRequest(request);
    setShowRejectModal(true);
  };

  // Table columns for Master Catalog
  const catalogColumns = [
    {
      header: 'Make/Model',
      accessor: (row: MasterCar) => (
        <div>
          <div className="font-medium text-gray-900">{row.make || 'N/A'} {row.model || 'N/A'}</div>
          <div className="text-sm text-gray-700">{row.variant || 'N/A'}</div>
        </div>
      ),
    },
    {
      header: 'Year',
      accessor: (row: MasterCar) => row.year || 'N/A',
    },
    {
      header: 'Fuel Type',
      accessor: (row: MasterCar) => row.fuelType ? row.fuelType.replace('_', ' ') : 'N/A',
    },
    {
      header: 'Transmission',
      accessor: (row: MasterCar) => row.transmission || 'N/A',
    },
    {
      header: 'Base Price',
      accessor: (row: MasterCar) => row.basePrice ? `₹${row.basePrice.toLocaleString()}` : '₹0',
    },
    {
      header: 'Total Stock',
      accessor: (row: MasterCar) => (
        <span className="font-medium text-gray-900">
          {row.totalStock || row.globalStock || 0}
        </span>
      ),
    },
    {
      header: 'Available Stock',
      accessor: (row: MasterCar) => (
        <span className={`font-semibold ${(row.availableStock || 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
          {row.availableStock || 0}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: MasterCar) => (
        <div className="flex gap-2">
          <button
            onClick={() => openEditModal(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="Edit"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => openDeleteConfirm(row)}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  // Table columns for Requests
  const requestsColumns = [
    {
      header: 'Dealer',
      accessor: (row: InventoryRequest) => row.dealerName || 'Unknown',
    },
    {
      header: 'Car',
      accessor: (row: InventoryRequest) => `${row.carName || 'N/A'} ${row.carVariant || ''}`,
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
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            row.status === 'PENDING'
              ? 'bg-yellow-100 text-yellow-800'
              : row.status === 'APPROVED'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: 'Requested Date',
      accessor: (row: InventoryRequest) => new Date(row.requestedDate).toLocaleDateString(),
    },
    {
      header: 'Notes',
      accessor: (row: InventoryRequest) => row.dealerNotes || '-',
    },
    {
      header: 'Actions',
      accessor: (row: InventoryRequest) => (
        row.status === 'PENDING' ? (
          <div className="flex gap-2">
            <button
              onClick={() => handleApproveRequest(row)}
              className="p-1 text-green-600 hover:bg-green-50 rounded"
              title="Approve"
            >
              <Check size={16} />
            </button>
            <button
              onClick={() => openRejectModal(row)}
              className="p-1 text-red-600 hover:bg-red-50 rounded"
              title="Reject"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <span className="text-gray-800 text-sm">-</span>
        )
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Package className="text-blue-600" />
              Global Inventory Hub
            </h1>
            <p className="text-gray-800">Manage master catalog and dealer inventory requests</p>
          </div>
          {activeTab === 'catalog' && (
            <Button variant="primary" onClick={() => setShowAddCarModal(true)}>
              <Plus size={18} />
              Add to Catalog
            </Button>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'catalog'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              <Package size={18} />
              Master Catalog
            </button>
            <button
              onClick={() => setActiveTab('allocation')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'allocation'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              <Truck size={18} />
              Dealer Allocation
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`pb-3 px-1 border-b-2 font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'requests'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-800 hover:text-gray-900'
              }`}
            >
              <FileText size={18} />
              Dealer Requests
            </button>
          </div>
        </div>

        {/* Master Catalog Tab */}
        {activeTab === 'catalog' && (
          <>
            {/* Search */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    value={catalogSearch}
                    onChange={(e) => {
                      setCatalogSearch(e.target.value);
                      setCatalogPage(0);
                    }}
                    placeholder="Search by make, model, or variant..."
                  />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow">
              {catalogError ? (
                <div className="p-6 text-center">
                  <p className="text-red-600">Error loading catalog: {(catalogError as any)?.message || 'Unknown error'}</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['master-cars'] })}
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <>
                  <Table 
                    data={masterCarsData?.content || []} 
                    columns={catalogColumns} 
                    isLoading={loadingCatalog}
                    emptyMessage="No cars in catalog"
                  />

                  {/* Pagination */}
                  {masterCarsData && masterCarsData.totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing page {catalogPage + 1} of {masterCarsData.totalPages} ({masterCarsData.totalElements} total)
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCatalogPage(catalogPage - 1)}
                          disabled={catalogPage === 0}
                        >
                          <ChevronLeft size={16} />
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCatalogPage(catalogPage + 1)}
                          disabled={catalogPage >= masterCarsData.totalPages - 1}
                        >
                          Next
                          <ChevronRight size={16} />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}

        {/* Dealer Allocation Tab */}
        {activeTab === 'allocation' && <DealerAllocationTab />}

        {/* Dealer Requests Tab */}
        {activeTab === 'requests' && (
          <>
            {/* Filter */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Filter by Dealer
                  </label>
                  <SelectNative
                    value={filterDealerId || ''}
                    onChange={(e) => {
                      const value = e.target.value ? Number(e.target.value) : undefined;
                      setFilterDealerId(value);
                      setRequestsPage(0);
                    }}
                  >
                    <option value="">All Dealers</option>
                    {dealers.map((dealer: any) => (
                      <option key={dealer.id} value={dealer.id}>
                        {dealer.businessName}
                      </option>
                    ))}
                  </SelectNative>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow">
              {requestsError ? (
                <div className="p-6 text-center">
                  <p className="text-red-600">Error loading requests: {(requestsError as any)?.message || 'Unknown error'}</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['inventory-requests'] })}
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <>
                  <Table 
                    data={requestsData?.content || []} 
                    columns={requestsColumns} 
                    isLoading={loadingRequests}
                    emptyMessage="No inventory requests"
                  />

                  {/* Pagination */}
                  {requestsData && requestsData.totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing page {requestsPage + 1} of {requestsData.totalPages} ({requestsData.totalElements} total)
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
                          disabled={requestsPage >= requestsData.totalPages - 1}
                        >
                          Next
                          <ChevronRight size={16} />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}

        {/* Add Car Modal */}
        <Modal
          isOpen={showAddCarModal}
          onClose={() => {
            setShowAddCarModal(false);
            addCarForm.reset();
          }}
          title="Add Car to Catalog"
          size="lg"
        >
          <form onSubmit={addCarForm.handleSubmit(handleAddCar)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Make"
                required
                {...addCarForm.register('make')}
                error={addCarForm.formState.errors.make?.message}
              />
              <Input
                label="Model"
                required
                {...addCarForm.register('model')}
                error={addCarForm.formState.errors.model?.message}
              />
              <Input
                label="Variant"
                required
                {...addCarForm.register('variant')}
                error={addCarForm.formState.errors.variant?.message}
              />
              <Input
                label="Year"
                type="number"
                required
                {...addCarForm.register('year', { valueAsNumber: true })}
                error={addCarForm.formState.errors.year?.message}
              />
              <SelectNative
                label="Fuel Type"
                required
                {...addCarForm.register('fuelType')}
                error={addCarForm.formState.errors.fuelType?.message}
              >
                <option value="">Select Fuel Type</option>
                <option value="PETROL">Petrol</option>
                <option value="DIESEL">Diesel</option>
                <option value="ELECTRIC">Electric</option>
                <option value="HYBRID">Hybrid</option>
                <option value="CNG">CNG</option>
              </SelectNative>
              <SelectNative
                label="Transmission"
                required
                {...addCarForm.register('transmission')}
                error={addCarForm.formState.errors.transmission?.message}
              >
                <option value="">Select Transmission</option>
                <option value="MANUAL">Manual</option>
                <option value="AUTOMATIC">Automatic</option>
                <option value="CVT">CVT</option>
                <option value="DCT">DCT</option>
              </SelectNative>
              <Input
                label="Base Price (₹)"
                type="number"
                required
                {...addCarForm.register('basePrice', { valueAsNumber: true })}
                error={addCarForm.formState.errors.basePrice?.message}
              />
              <Input
                label="Total Stock"
                type="number"
                {...addCarForm.register('totalStock', { valueAsNumber: true })}
                error={addCarForm.formState.errors.totalStock?.message}
                helperText="Initial stock (will be set as available stock)"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAddCarModal(false);
                  addCarForm.reset();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={addCarMutation.isPending}>
                {addCarMutation.isPending ? 'Adding...' : 'Add Car'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Edit Car Modal */}
        <Modal
          isOpen={showEditCarModal}
          onClose={() => {
            setShowEditCarModal(false);
            setSelectedCar(null);
          }}
          title="Edit Car"
          size="lg"
        >
          <form onSubmit={editCarForm.handleSubmit(handleEditCar)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Make"
                required
                {...editCarForm.register('make')}
                error={editCarForm.formState.errors.make?.message}
              />
              <Input
                label="Model"
                required
                {...editCarForm.register('model')}
                error={editCarForm.formState.errors.model?.message}
              />
              <Input
                label="Variant"
                required
                {...editCarForm.register('variant')}
                error={editCarForm.formState.errors.variant?.message}
              />
              <Input
                label="Year"
                type="number"
                required
                {...editCarForm.register('year', { valueAsNumber: true })}
                error={editCarForm.formState.errors.year?.message}
              />
              <SelectNative
                label="Fuel Type"
                required
                {...editCarForm.register('fuelType')}
                error={editCarForm.formState.errors.fuelType?.message}
              >
                <option value="PETROL">Petrol</option>
                <option value="DIESEL">Diesel</option>
                <option value="ELECTRIC">Electric</option>
                <option value="HYBRID">Hybrid</option>
                <option value="CNG">CNG</option>
              </SelectNative>
              <SelectNative
                label="Transmission"
                required
                {...editCarForm.register('transmission')}
                error={editCarForm.formState.errors.transmission?.message}
              >
                <option value="MANUAL">Manual</option>
                <option value="AUTOMATIC">Automatic</option>
                <option value="CVT">CVT</option>
                <option value="DCT">DCT</option>
              </SelectNative>
              <Input
                label="Base Price (₹)"
                type="number"
                required
                {...editCarForm.register('basePrice', { valueAsNumber: true })}
                error={editCarForm.formState.errors.basePrice?.message}
              />
              <Input
                label="Total Stock"
                type="number"
                {...editCarForm.register('totalStock', { valueAsNumber: true })}
                error={editCarForm.formState.errors.totalStock?.message}
                helperText="Total stock (available stock updates separately)"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowEditCarModal(false);
                  setSelectedCar(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={editCarMutation.isPending}>
                {editCarMutation.isPending ? 'Updating...' : 'Update Car'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteConfirm}
          onClose={() => {
            setShowDeleteConfirm(false);
            setSelectedCar(null);
          }}
          title="Confirm Delete"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-gray-700">
              Are you sure you want to delete <strong>{selectedCar?.make} {selectedCar?.model}</strong> from the catalog?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedCar(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteCar}
                disabled={deleteCarMutation.isPending}
              >
                {deleteCarMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Reject Request Modal */}
        <Modal
          isOpen={showRejectModal}
          onClose={() => {
            setShowRejectModal(false);
            setSelectedRequest(null);
            setRejectReason('');
          }}
          title="Reject Request"
          size="md"
        >
          <div className="space-y-4">
            <p className="text-gray-700">
              Please provide a reason for rejecting this inventory request:
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              placeholder="Enter rejection reason..."
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedRequest(null);
                  setRejectReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleRejectRequest}
                disabled={rejectRequestMutation.isPending || !rejectReason.trim()}
              >
                {rejectRequestMutation.isPending ? 'Rejecting...' : 'Reject Request'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default AdminInventory;
