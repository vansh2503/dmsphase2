import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import SearchInput from '@/components/common/SearchInput';
import Pagination from '@/components/common/Pagination';
import DealerForm from '@/components/forms/DealerForm';
import { dealerService } from '@/services/dealerService';
import { Dealer, RegisterDealerRequest } from '@/types';
import toast, { Toaster } from 'react-hot-toast';
import { Edit, Trash2, Plus, Building2 } from 'lucide-react';

const AdminDealers: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDealer, setSelectedDealer] = useState<Dealer | null>(null);

  // Fetch dealers with pagination
  const { data: dealersPage, isLoading } = useQuery({
    queryKey: ['dealers', page, size, searchTerm, statusFilter],
    queryFn: () => dealerService.getPaginated({ 
      page, 
      size, 
      search: searchTerm || undefined,
      active: statusFilter === 'all' ? undefined : statusFilter === 'active'
    }),
  });

  // Fetch dealer counts
  const { data: counts } = useQuery({
    queryKey: ['dealer-counts'],
    queryFn: () => dealerService.getCounts(),
  });

  const createMutation = useMutation({
    mutationFn: (data: RegisterDealerRequest) => dealerService.register(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dealers'] });
      toast.success('Dealer added successfully');
      setIsModalOpen(false);
      setPage(0); // Reset to first page
    },
    onError: () => {
      toast.error('Failed to add dealer');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => dealerService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dealers'] });
      toast.success('Dealer updated successfully');
      setIsModalOpen(false);
      setSelectedDealer(null);
    },
    onError: () => {
      toast.error('Failed to update dealer');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: dealerService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dealers'] });
      toast.success('Dealer deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete dealer');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      dealerService.updateStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dealers'] });
      queryClient.invalidateQueries({ queryKey: ['dealer-counts'] });
      toast.success('Dealer status updated successfully');
    },
    onError: () => {
      toast.error('Failed to update dealer status');
    },
  });

  const handleSubmit = (data: any) => {
    if (selectedDealer) {
      updateMutation.mutate({ id: selectedDealer.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (dealer: Dealer) => {
    setSelectedDealer(dealer);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this dealer?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleAddNew = () => {
    setSelectedDealer(null);
    setIsModalOpen(true);
  };

  const handleToggleStatus = (dealer: Dealer) => {
    toggleStatusMutation.mutate({ id: dealer.id, isActive: !dealer.isActive });
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPage(0); // Reset to first page on search
  };

  const handleStatusFilterChange = (filter: 'all' | 'active' | 'inactive') => {
    setStatusFilter(filter);
    setPage(0); // Reset to first page on filter change
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const columns = [
    {
      header: 'CODE',
      accessor: 'dealerCode' as keyof Dealer,
    },
    {
      header: 'BUSINESS NAME',
      accessor: 'businessName' as keyof Dealer,
    },
    {
      header: 'CONTACT PERSON',
      accessor: 'contactPerson' as keyof Dealer,
    },
    {
      header: 'PHONE',
      accessor: 'phone' as keyof Dealer,
    },
    {
      header: 'CITY',
      accessor: 'city' as keyof Dealer,
    },
    {
      header: 'STATUS',
      accessor: (row: Dealer) => (
        <button
          onClick={() => handleToggleStatus(row)}
          disabled={toggleStatusMutation.isPending}
          className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
            row.isActive 
              ? 'bg-green-100 text-green-700 hover:bg-green-200' 
              : 'bg-red-100 text-red-700 hover:bg-red-200'
          } ${toggleStatusMutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          title="Click to toggle status"
        >
          {toggleStatusMutation.isPending ? 'Updating...' : row.isActive ? 'Active' : 'Inactive'}
        </button>
      ),
    },
    {
      header: 'ACTIONS',
      accessor: (row: Dealer) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Building2 className="text-blue-600" />
              Dealers
            </h1>
            <p className="text-gray-800">Manage all dealerships in the system</p>
          </div>
          <Button variant="primary" onClick={handleAddNew}>
            <Plus size={20} />
            Add Dealer
          </Button>
        </div>

        {/* Stats Cards */}
        {counts && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Dealers</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{counts.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Building2 className="text-blue-600" size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Dealers</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{counts.active}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Building2 className="text-green-600" size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Inactive Dealers</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">{counts.inactive}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <Building2 className="text-red-600" size={24} />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-4 space-y-4">
          <SearchInput
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search dealers by name, code, or city..."
          />
          
          {/* Status Filter Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => handleStatusFilterChange('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All ({counts?.total || 0})
            </button>
            <button
              onClick={() => handleStatusFilterChange('active')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'active'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Active ({counts?.active || 0})
            </button>
            <button
              onClick={() => handleStatusFilterChange('inactive')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'inactive'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Inactive ({counts?.inactive || 0})
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <Table
            data={dealersPage?.content || []}
            columns={columns}
            isLoading={isLoading}
            emptyMessage="No dealers found"
          />

          {/* Pagination */}
          {dealersPage && (
            <Pagination
              currentPage={dealersPage.pageNumber}
              totalPages={dealersPage.totalPages}
              totalElements={dealersPage.totalElements}
              pageSize={dealersPage.pageSize}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDealer(null);
        }}
        title={selectedDealer ? 'Edit Dealer' : 'Add New Dealer'}
        size="lg"
      >
        <DealerForm
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setSelectedDealer(null);
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
          initialData={selectedDealer ? {
            businessName: selectedDealer.businessName,
            contactPerson: selectedDealer.contactPerson,
            email: '', // Email not available in Dealer type
            phone: selectedDealer.phone,
            address: selectedDealer.address,
            city: selectedDealer.city,
            state: selectedDealer.state,
            pincode: selectedDealer.pincode,
            gstNumber: selectedDealer.gstNumber,
          } : undefined}
        />
      </Modal>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default AdminDealers;
