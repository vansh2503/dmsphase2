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
import { employeeService } from '@/services/employeeService';
import { Customer } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { Users, Plus, Edit2, Eye, Search, UserCheck } from 'lucide-react';
import { queryKeys } from '@/utils/queryKeys';

// Search validation schema
const searchSchema = z.object({
  name: z.string().min(1, 'Name is required for search'),
  phone: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;


const DealerCustomers: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterEmployeeId, setFilterEmployeeId] = useState<number | undefined>();
  const [filterStatus, setFilterStatus] = useState<boolean | undefined>();
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | undefined>();

  // Fetch employees for filter and assignment
  const { data: employees = [] } = useQuery({
    queryKey: queryKeys.employees.all,
    queryFn: employeeService.getActive,
  });

  // Fetch customers with pagination
  const { data: customersPage, isLoading } = useQuery({
    queryKey: queryKeys.customers.list({ page, size, employeeId: filterEmployeeId, isActive: filterStatus }),
    queryFn: () => customerService.getPaginated({ page, size }),
    enabled: !searchMode,
  });

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => customerService.create(data, selectedEmployeeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
      toast.success('Customer added successfully');
      setIsModalOpen(false);
      setSelectedEmployeeId(undefined);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add customer');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => customerService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
      toast.success('Customer updated successfully');
      setIsModalOpen(false);
      setSelectedCustomer(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update customer');
    },
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      let results = await customerService.search(data.name);
      
      // Apply phone filter if provided
      if (data.phone) {
        results = results.filter(customer => 
          customer.phone.includes(data.phone!) || 
          (customer.alternatePhone && customer.alternatePhone.includes(data.phone!))
        );
      }
      
      setSearchResults(results);
      setSearchMode(true);
      toast.success(`Found ${results.length} customer(s)`);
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
    setFilterEmployeeId(undefined);
    setFilterStatus(undefined);
    setPage(0);
    setSearchMode(false); // Exit search mode
  };

  const handleSubmit = (data: any) => {
    if (selectedCustomer) {
      updateMutation.mutate({ id: selectedCustomer.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
  };

  const handleViewDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowDetailsModal(true);
  };

  const handleAssignEmployee = (customer: Customer) => {
    setSelectedCustomer(customer);
    setSelectedEmployeeId(customer.employeeId || undefined);
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async () => {
    if (!selectedCustomer || !selectedEmployeeId) return;
    
    try {
      // Update customer with new employee assignment
      await customerService.update(selectedCustomer.id, {
        ...selectedCustomer,
        employeeId: selectedEmployeeId,
      } as any);
      
      queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
      toast.success('Employee assigned successfully');
      setShowAssignModal(false);
      setSelectedCustomer(null);
      setSelectedEmployeeId(undefined);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to assign employee');
    }
  };

  const handleAddNew = () => {
    setSelectedCustomer(null);
    setIsModalOpen(true);
  };

  // Apply client-side filtering
  const applyFilters = (data: Customer[]) => {
    let filtered = data;
    
    if (filterEmployeeId) {
      filtered = filtered.filter(customer => customer.employeeId === filterEmployeeId);
    }
    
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
      header: 'Email',
      accessor: 'email' as keyof Customer,
    },
    {
      header: 'Phone',
      accessor: (row: Customer) => (
        <div>
          <div>{row.phone}</div>
          {row.alternatePhone && (
            <div className="text-sm text-gray-700">{row.alternatePhone}</div>
          )}
        </div>
      ),
    },
    {
      header: 'City',
      accessor: 'city' as keyof Customer,
    },
    {
      header: 'Assigned Employee',
      accessor: (row: Customer) => row.employeeName || (
        <span className="text-gray-800 italic">Unassigned</span>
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
            onClick={() => handleAssignEmployee(row)}
            className="p-1 text-purple-600 hover:bg-purple-50 rounded"
            title="Assign Employee"
          >
            <UserCheck size={16} />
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
              Customers Management
            </h1>
            <p className="text-gray-800">Manage your dealership customers</p>
          </div>
          <Button variant="primary" onClick={handleAddNew}>
            <Plus size={20} />
            Add Customer
          </Button>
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
                  Employee
                </label>
                <SelectNative
                  value={filterEmployeeId || ''}
                  onChange={(e) => {
                    const value = e.target.value ? Number(e.target.value) : undefined;
                    setFilterEmployeeId(value);
                    setPage(0);
                  }}
                >
                  <option value="">All Employees</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName}
                    </option>
                  ))}
                </SelectNative>
              </div>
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
              {/* Customer Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Customer Information</h4>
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
                  {selectedCustomer.alternatePhone && (
                    <div>
                      <span className="text-gray-800">Alternate Phone:</span>
                      <p className="font-medium">{selectedCustomer.alternatePhone}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-800">City:</span>
                    <p className="font-medium">{selectedCustomer.city}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">State:</span>
                    <p className="font-medium">{selectedCustomer.state}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Assigned Employee:</span>
                    <p className="font-medium">{selectedCustomer.employeeName || 'Unassigned'}</p>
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

              {/* Address */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Address</h4>
                <p className="text-sm text-gray-700">
                  {selectedCustomer.address}, {selectedCustomer.city}, {selectedCustomer.state} - {selectedCustomer.pincode}
                </p>
              </div>

              {/* Additional Info */}
              {(selectedCustomer.occupation || selectedCustomer.annualIncome) && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Additional Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {selectedCustomer.occupation && (
                      <div>
                        <span className="text-gray-800">Occupation:</span>
                        <p className="font-medium">{selectedCustomer.occupation}</p>
                      </div>
                    )}
                    {selectedCustomer.annualIncome && (
                      <div>
                        <span className="text-gray-800">Annual Income:</span>
                        <p className="font-medium">₹{selectedCustomer.annualIncome.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* History Section - Placeholder */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Activity History</h4>
                <p className="text-sm text-gray-700 italic">
                  History of leads, bookings, and test drives will be displayed here.
                </p>
              </div>
            </div>
          )}
        </Modal>

        {/* Assign Employee Modal */}
        <Modal
          isOpen={showAssignModal}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedCustomer(null);
            setSelectedEmployeeId(undefined);
          }}
          title="Assign Employee"
          size="md"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-800">
              Assign an employee to manage this customer
            </p>
            <SelectNative
              label="Select Employee"
              required
              value={selectedEmployeeId || ''}
              onChange={(e) => setSelectedEmployeeId(Number(e.target.value))}
            >
              <option value="">Select an employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.firstName} {employee.lastName} - {employee.designation}
                </option>
              ))}
            </SelectNative>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedCustomer(null);
                  setSelectedEmployeeId(undefined);
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleAssignSubmit}
                disabled={!selectedEmployeeId}
              >
                Assign Employee
              </Button>
            </div>
          </div>
        </Modal>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedCustomer(null);
          }}
          title={selectedCustomer ? 'Edit Customer' : 'Add New Customer'}
          size="lg"
        >
          <CustomerForm
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedCustomer(null);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
            initialData={selectedCustomer ? {
              firstName: selectedCustomer.firstName,
              lastName: selectedCustomer.lastName,
              email: selectedCustomer.email || '',
              phone: selectedCustomer.phone,
              alternatePhone: selectedCustomer.alternatePhone || '',
              address: selectedCustomer.address,
              city: selectedCustomer.city,
              state: selectedCustomer.state,
              pincode: selectedCustomer.pincode,
              dateOfBirth: selectedCustomer.dateOfBirth || '',
              occupation: selectedCustomer.occupation || '',
              annualIncome: selectedCustomer.annualIncome || undefined,
            } : undefined}
          />
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default DealerCustomers;
