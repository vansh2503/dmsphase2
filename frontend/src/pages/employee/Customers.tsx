import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Pagination from '@/components/common/Pagination';
import CustomerForm from '@/components/forms/CustomerForm';
import { customerService } from '@/services/customerService';
import { Customer } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { Users, Search, Eye, Phone, Mail, MapPin, Plus, Edit2, Power } from 'lucide-react';

// Search validation schema
const searchSchema = z.object({
  name: z.string().min(1, 'Name is required for search'),
  phone: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

const EmployeeCustomers: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterStatus, setFilterStatus] = useState<boolean | undefined>();
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Fetch customers with pagination (backend filters by employee automatically)
  const { data: customersPage, isLoading } = useQuery({
    queryKey: ['employee-customers', page, size, filterStatus],
    queryFn: () => customerService.getPaginated({ page, size }),
    enabled: !searchMode,
  });

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Create customer mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => customerService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-customers'] });
      toast.success('Customer added successfully');
      setIsAddModalOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add customer');
    },
  });

  // Update customer mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => customerService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-customers'] });
      toast.success('Customer updated successfully');
      setIsEditModalOpen(false);
      setSelectedCustomer(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update customer');
    },
  });

  // Toggle status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => 
      customerService.toggleStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-customers'] });
      toast.success('Customer status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      const results = await customerService.search(data.name);
      
      // Apply phone filter if provided
      let filtered = results;
      if (data.phone) {
        filtered = results.filter(customer => 
          customer.phone?.includes(data.phone!)
        );
      }
      
      setSearchResults(filtered);
      setSearchMode(true);
      toast.success(`Found ${filtered.length} customer(s)`);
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
    setFilterStatus(undefined);
    setPage(0);
    setSearchMode(false);
  };

  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowDetailsModal(true);
  };

  const handleAddCustomer = (data: any) => {
    createMutation.mutate(data);
  };

  const handleAddNew = () => {
    setIsAddModalOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsEditModalOpen(true);
  };

  const handleUpdateCustomer = (data: any) => {
    if (selectedCustomer) {
      updateMutation.mutate({ id: selectedCustomer.id, data });
    }
  };

  const handleToggleStatus = (customer: Customer) => {
    if (window.confirm(`Are you sure you want to ${customer.isActive ? 'deactivate' : 'activate'} this customer?`)) {
      toggleStatusMutation.mutate({ id: customer.id, isActive: !customer.isActive });
    }
  };

  // Apply client-side filtering for status
  const applyFilters = (data: Customer[]) => {
    let filtered = data;
    
    if (filterStatus !== undefined) {
      filtered = filtered.filter(customer => customer.isActive === filterStatus);
    }
    
    return filtered;
  };

  // Table columns
  const columns = [
    {
      header: 'Customer',
      accessor: (row: Customer) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.firstName} {row.lastName}
          </div>
          <div className="text-sm text-gray-700">{row.customerCode}</div>
        </div>
      ),
    },
    {
      header: 'Contact',
      accessor: (row: Customer) => (
        <div>
          <div className="flex items-center gap-1 text-sm text-gray-900">
            <Phone size={14} />
            {row.phone}
          </div>
          {row.email && (
            <div className="flex items-center gap-1 text-sm text-gray-700">
              <Mail size={14} />
              {row.email}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Location',
      accessor: (row: Customer) => (
        <div className="flex items-center gap-1 text-sm text-gray-900">
          <MapPin size={14} />
          {row.city}, {row.state}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (row: Customer) => (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            row.isActive
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: Customer) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewDetails(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleEdit(row)}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => handleToggleStatus(row)}
            className={`p-1 rounded ${
              row.isActive 
                ? 'text-red-600 hover:bg-red-50' 
                : 'text-green-600 hover:bg-green-50'
            }`}
            title={row.isActive ? 'Deactivate' : 'Activate'}
          >
            <Power size={16} />
          </button>
        </div>
      ),
    },
  ];

  const displayData = searchMode 
    ? applyFilters(searchResults) 
    : applyFilters(customersPage?.content || []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="text-blue-600" />
              My Customers
            </h1>
            <p className="text-gray-800">Manage your assigned customers</p>
          </div>
          <Button variant="primary" onClick={handleAddNew}>
            <Plus size={20} />
            Add Customer
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-800">Total Customers</div>
            <div className="text-2xl font-bold text-gray-900">
              {customersPage?.totalElements || 0}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-800">Active Customers</div>
            <div className="text-2xl font-bold text-green-600">
              {customersPage?.content?.filter(c => c.isActive).length || 0}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-800">Inactive Customers</div>
            <div className="text-2xl font-bold text-red-600">
              {customersPage?.content?.filter(c => !c.isActive).length || 0}
            </div>
          </div>
        </div>

        {/* Advanced Search Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search size={20} />
            Advanced Search
          </h3>
          <form onSubmit={searchForm.handleSubmit(handleSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <Input
                  {...searchForm.register('name')}
                  placeholder="Enter customer name"
                  error={searchForm.formState.errors.name?.message}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone (Optional)
                </label>
                <Input
                  {...searchForm.register('phone')}
                  placeholder="Enter phone number"
                  error={searchForm.formState.errors.phone?.message}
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
            <h3 className="font-semibold text-gray-900 mb-4">Filters</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <SelectNative
                  value={filterStatus === undefined ? '' : filterStatus ? 'true' : 'false'}
                  onChange={(e) => {
                    const value = e.target.value === '' ? undefined : e.target.value === 'true';
                    setFilterStatus(value);
                    setPage(0);
                  }}
                >
                  <option value="">All Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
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
          {!searchMode && customersPage && (
            <Pagination
              currentPage={customersPage.pageNumber}
              totalPages={customersPage.totalPages}
              totalElements={customersPage.totalElements}
              pageSize={customersPage.pageSize}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          )}
        </div>

        {/* Customer Details Modal */}
        <Modal
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedCustomer(null);
          }}
          title="Customer Details"
        >
          {selectedCustomer && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Personal Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Name:</span>
                    <p className="font-medium">
                      {selectedCustomer.firstName} {selectedCustomer.lastName}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Code:</span>
                    <p className="font-medium">{selectedCustomer.customerCode}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Email:</span>
                    <p className="font-medium">{selectedCustomer.email || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Phone:</span>
                    <p className="font-medium">{selectedCustomer.phone}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Status:</span>
                    <p>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          selectedCustomer.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {selectedCustomer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Address Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Address:</span>
                    <p className="font-medium">{selectedCustomer.address}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">City:</span>
                    <p className="font-medium">{selectedCustomer.city}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">State:</span>
                    <p className="font-medium">{selectedCustomer.state}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Pincode:</span>
                    <p className="font-medium">{selectedCustomer.pincode}</p>
                  </div>
                </div>
              </div>

              {selectedCustomer.employeeName && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Assignment</h4>
                  <div className="text-sm">
                    <span className="text-gray-800">Assigned Employee:</span>
                    <p className="font-medium">{selectedCustomer.employeeName}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* Add Customer Modal */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add New Customer"
          size="lg"
        >
          <CustomerForm
            onSubmit={handleAddCustomer}
            onCancel={() => setIsAddModalOpen(false)}
            isLoading={createMutation.isPending}
          />
        </Modal>

        {/* Edit Customer Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedCustomer(null);
          }}
          title="Edit Customer"
          size="lg"
        >
          <CustomerForm
            onSubmit={handleUpdateCustomer}
            onCancel={() => {
              setIsEditModalOpen(false);
              setSelectedCustomer(null);
            }}
            isLoading={updateMutation.isPending}
            initialData={selectedCustomer ? {
              firstName: selectedCustomer.firstName,
              lastName: selectedCustomer.lastName,
              email: selectedCustomer.email,
              phone: selectedCustomer.phone,
              alternatePhone: selectedCustomer.alternatePhone || undefined,
              address: selectedCustomer.address,
              city: selectedCustomer.city,
              state: selectedCustomer.state,
              pincode: selectedCustomer.pincode,
              dateOfBirth: selectedCustomer.dateOfBirth || undefined,
              occupation: selectedCustomer.occupation || undefined,
              annualIncome: selectedCustomer.annualIncome || undefined,
            } : undefined}
          />
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default EmployeeCustomers;
