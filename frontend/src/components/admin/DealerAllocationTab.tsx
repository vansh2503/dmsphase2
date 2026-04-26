import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Truck, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import Table from '../common/Table';
import Button from '../common/Button';
import Input from '../common/Input';
import SelectNative from '../common/SelectNative';
import Modal from '../common/Modal';
import { adminAllocationService, masterCarService } from '@/services/carService';
import { dealerService } from '@/services/dealerService';
import { DealerAllocation } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { queryKeys } from '@/utils/queryKeys';

// Allocation Schema
const allocationSchema = z.object({
  dealerId: z.number().min(1, 'Dealer is required'),
  masterCarId: z.number().min(1, 'Car is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  price: z.number().min(0, 'Price must be positive'),
  notes: z.string().optional(),
});

type AllocationForm = z.infer<typeof allocationSchema>;

const DealerAllocationTab: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [filterDealerId, setFilterDealerId] = useState<number | undefined>();
  const [showAllocationModal, setShowAllocationModal] = useState(false);

  // Fetch dealers
  const { data: dealers = [] } = useQuery({
    queryKey: queryKeys.dealers.all,
    queryFn: dealerService.getAll,
  });

  // Fetch master cars
  const { data: masterCars = [] } = useQuery({
    queryKey: ['master-cars-all'],
    queryFn: masterCarService.getAll,
  });

  // Fetch allocations
  const { data: allocationsData, isLoading } = useQuery({
    queryKey: ['allocations', page, size, filterDealerId],
    queryFn: () => adminAllocationService.getAllocations({ 
      page, 
      size, 
      dealerId: filterDealerId 
    }),
  });

  // Allocation form
  const allocationForm = useForm<AllocationForm>({
    resolver: zodResolver(allocationSchema),
  });

  // Watch selected car to auto-fill price
  const selectedCarId = allocationForm.watch('masterCarId');
  React.useEffect(() => {
    if (selectedCarId) {
      const car = masterCars.find((c: any) => c.id === selectedCarId);
      if (car) {
        allocationForm.setValue('price', car.basePrice);
      }
    }
  }, [selectedCarId, masterCars, allocationForm]);

  // Allocation mutation
  const allocationMutation = useMutation({
    mutationFn: adminAllocationService.allocate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
      queryClient.invalidateQueries({ queryKey: ['master-cars'] });
      toast.success('Cars allocated successfully');
      setShowAllocationModal(false);
      allocationForm.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to allocate cars');
    },
  });

  // Handler
  const handleAllocate = (data: AllocationForm) => {
    allocationMutation.mutate(data);
  };

  // Table columns
  const columns = [
    {
      header: 'Dealer',
      accessor: (row: DealerAllocation) => row.dealerName || 'Unknown',
    },
    {
      header: 'Car',
      accessor: (row: DealerAllocation) => (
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
      accessor: (row: DealerAllocation) => row.year || 'N/A',
    },
    {
      header: 'Price',
      accessor: (row: DealerAllocation) => `₹${row.price?.toLocaleString() || '0'}`,
    },
    {
      header: 'Assigned',
      accessor: (row: DealerAllocation) => (
        <span className="font-semibold text-blue-600">
          {row.quantityAssigned || 0}
        </span>
      ),
    },
    {
      header: 'Available',
      accessor: (row: DealerAllocation) => (
        <span className={`font-semibold ${(row.quantityAvailable || 0) > 0 ? 'text-green-600' : 'text-gray-600'}`}>
          {row.quantityAvailable || 0}
        </span>
      ),
    },
    {
      header: 'Sold',
      accessor: (row: DealerAllocation) => (
        <span className="font-semibold text-gray-600">
          {row.quantitySold || 0}
        </span>
      ),
    },
    {
      header: 'Allocated Date',
      accessor: (row: DealerAllocation) => row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : 'N/A',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Truck className="text-blue-600" />
            Dealer Allocations
          </h2>
          <p className="text-sm text-gray-800">Allocate cars from master catalog to dealers</p>
        </div>
        <Button variant="primary" onClick={() => setShowAllocationModal(true)}>
          <Plus size={18} />
          Allocate Cars
        </Button>
      </div>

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
                setPage(0);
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
        <Table 
          data={allocationsData?.content || []} 
          columns={columns} 
          isLoading={isLoading}
          emptyMessage="No allocations found"
        />

        {/* Pagination */}
        {allocationsData && allocationsData.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing page {page + 1} of {allocationsData.totalPages} ({allocationsData.totalElements} total)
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
                disabled={page >= allocationsData.totalPages - 1}
              >
                Next
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Allocation Modal */}
      <Modal
        isOpen={showAllocationModal}
        onClose={() => {
          setShowAllocationModal(false);
          allocationForm.reset();
        }}
        title="Allocate Cars to Dealer"
        size="md"
      >
        <form onSubmit={allocationForm.handleSubmit(handleAllocate)} className="space-y-4">
          <SelectNative
            label="Dealer"
            required
            {...allocationForm.register('dealerId', { valueAsNumber: true })}
            error={allocationForm.formState.errors.dealerId?.message}
          >
            <option value="">Select Dealer</option>
            {dealers.map((dealer: any) => (
              <option key={dealer.id} value={dealer.id}>
                {dealer.businessName}
              </option>
            ))}
          </SelectNative>

          <SelectNative
            label="Car"
            required
            {...allocationForm.register('masterCarId', { valueAsNumber: true })}
            error={allocationForm.formState.errors.masterCarId?.message}
          >
            <option value="">Select Car</option>
            {masterCars.map((car: any) => (
              <option key={car.id} value={car.id}>
                {car.make} {car.model} {car.variant} ({car.year}) - Available: {car.availableStock || 0}
              </option>
            ))}
          </SelectNative>

          <Input
            label="Quantity"
            type="number"
            required
            min="1"
            {...allocationForm.register('quantity', { valueAsNumber: true })}
            error={allocationForm.formState.errors.quantity?.message}
          />

          <Input
            label="Price per Unit (₹)"
            type="number"
            required
            min="0"
            {...allocationForm.register('price', { valueAsNumber: true })}
            error={allocationForm.formState.errors.price?.message}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes (Optional)
            </label>
            <textarea
              {...allocationForm.register('notes')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Add any notes about this allocation..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowAllocationModal(false);
                allocationForm.reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={allocationMutation.isPending}>
              {allocationMutation.isPending ? 'Allocating...' : 'Allocate'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DealerAllocationTab;
