import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Search, Eye } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Modal from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import { adminCustomerService } from '@/services/customerService';
import { dealerService } from '@/services/dealerService';
import { adminEmployeeService } from '@/services/employeeService';
import { Customer } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { queryKeys } from '@/utils/queryKeys';

// Search validation schema
const searchSchema = z.object({
  name: z.string().min(1, 'Name is required for search'),
  phone: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

const AdminCustomers: React.FC = () => {
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterDealerId, setFilterDealerId] = useState<number | undefined>();
  const [filterEmployeeId, setFilterEmployeeId] = useState<number | undefined>();
  const [filterStatus, setFilterStatus] = useState<boolean | undefined>();
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Fetch dealers for filter
  const { data: dealers = [] } = useQuery({
    queryKey: queryKeys.dealers.all,
    queryFn: dealerService.getAll,
  });

  // Fetch employees for filter (filtered by dealer if selected)
  const { data: employees = [] } = useQuery({
    queryKey: queryKeys.employees.byDealer(filterDealerId || 0),
    queryFn: () => filterDealerId 
      ? adminEmployeeService.getAll({ dealerId: filterDealerId })
      : Promise.resolve({ content: [], pageNumber: 0, pageSize: 0, totalElements: 0, totalPages: 0, last: true }),
    enabled: !!filterDealerId,
  });

  // Fetch customers with pagination and filtering
  const { data: customersPage, isLoading } = useQuery({
    queryKey: queryKeys.customers.list({ page, size, filterDealerId, filterEmployeeId, filterStatus }),
    queryFn: () => {
      // Only include defined filter params (omit undefined to avoid sending empty values)
      const params: any = { page, size };
      if (filterDealerId !== undefined) params.dealerId = filterDealerId;
      if (filterEmployeeId !== undefined) params.employeeId = filterEmployeeId;
      if (filterStatus !== undefined) params.isActive = filterStatus;
      
      return adminCustomerService.getPaginated(params);
    },
    enabled: !searchMode,
  });

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      const results = await adminCustomerService.advancedSearch(
        data.name,
        data.phone || undefined
      );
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
    setFilterDealerId(undefined);
    setFilterEmployeeId(undefined);
    setFilterStatus(undefined);
    setPage(0);
    setSearchMode(false); // Exit search mode
  };

  const handleViewDetails = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowDetailsModal(true);
    
    // Fetch customer history
    try {
      const history = await adminCustomerService.getCustomerHistory(customer.id);
      // Update selected customer with history
      setSelectedCustomer({ ...customer, ...history });
    } catch (error) {
      console.error('Failed to fetch customer history:', error);
    }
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
        <button
          onClick={() => handleViewDetails(row)}
          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
          title="View Details"
        >
          <Eye size={18} />
        </button>
      ),
    },
  ];

  const displayData = searchMode ? searchResults : customersPage?.content || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="text-blue-600" />
            Customers Management
          </h1>
          <p className="text-gray-800">View and manage customers across all dealerships</p>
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dealer
                </label>
                <SelectNative
                  value={filterDealerId || ''}
                  onChange={(e) => {
                    const value = e.target.value ? Number(e.target.value) : undefined;
                    setFilterDealerId(value);
                    setFilterEmployeeId(undefined); // Reset employee filter when dealer changes
                    setPage(0);
                  }}
                >
                  <option value="">All Dealers</option>
                  {dealers.map((dealer) => (
                    <option key={dealer.id} value={dealer.id}>
                      {dealer.businessName}
                    </option>
                  ))}
                </SelectNative>
              </div>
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
                  disabled={!filterDealerId}
                >
                  <option value="">All Employees</option>
                  {employees && 'content' in employees && employees.content.map((employee) => (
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
                    <p className="font-medium">{selectedCustomer.email}</p>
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
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default AdminCustomers;
