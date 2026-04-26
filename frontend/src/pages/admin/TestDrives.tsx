import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Car, Search, Eye, Star } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Modal from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import { adminTestDriveService } from '@/services/testDriveService';
import { dealerService } from '@/services/dealerService';
import { TestDrive, TestDriveStatus } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { queryKeys } from '@/utils/queryKeys';

// Search validation schema
const searchSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  phone: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

const AdminTestDrives: React.FC = () => {
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterDealerId, setFilterDealerId] = useState<number | undefined>();
  const [filterStatus, setFilterStatus] = useState<TestDriveStatus | undefined>();
  const [filterDateFrom, setFilterDateFrom] = useState<string>('');
  const [filterDateTo, setFilterDateTo] = useState<string>('');
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<TestDrive[]>([]);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedTestDrive, setSelectedTestDrive] = useState<TestDrive | null>(null);

  // Fetch dealers for filter
  const { data: dealers = [] } = useQuery({
    queryKey: queryKeys.dealers.all,
    queryFn: dealerService.getAll,
  });

  // Fetch test drives with pagination
  const { data: testDrivesPage, isLoading } = useQuery({
    queryKey: ['test-drives', page, size, filterDealerId, filterStatus, filterDateFrom, filterDateTo],
    queryFn: async () => {
      const allTestDrives = await adminTestDriveService.getAll();
      
      // Apply filters
      let filtered = allTestDrives;
      
      if (filterStatus) {
        filtered = filtered.filter(td => td.status === filterStatus);
      }
      
      if (filterDateFrom) {
        filtered = filtered.filter(td => 
          new Date(td.scheduledDate) >= new Date(filterDateFrom)
        );
      }
      
      if (filterDateTo) {
        filtered = filtered.filter(td => 
          new Date(td.scheduledDate) <= new Date(filterDateTo)
        );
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
    queryKey: ['test-drive-statistics'],
    queryFn: adminTestDriveService.getStatistics,
  });

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      const results = await adminTestDriveService.advancedSearch({
        customerName: data.customerName,
        phone: data.phone,
        dateFrom: data.dateFrom,
        dateTo: data.dateTo,
      });
      setSearchResults(results);
      setSearchMode(true);
      toast.success(`Found ${results.length} test drive(s)`);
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
    setFilterStatus(undefined);
    setFilterDateFrom('');
    setFilterDateTo('');
    setPage(0);
    setSearchMode(false); // Exit search mode
  };

  const handleViewDetails = (testDrive: TestDrive) => {
    setSelectedTestDrive(testDrive);
    setShowDetailsModal(true);
  };

  // Status badge helper
  const getStatusBadge = (status: TestDriveStatus) => {
    const colors = {
      SCHEDULED: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
      NO_SHOW: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Rating stars helper
  const renderRating = (rating: number | null) => {
    if (!rating) return <span className="text-gray-800 text-sm">No rating</span>;
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
        <span className="text-sm text-gray-800 ml-1">({rating})</span>
      </div>
    );
  };

  // Table columns
  const columns = [
    {
      header: 'Customer',
      accessor: (row: TestDrive) => row.customerName || 'N/A',
    },
    {
      header: 'Car',
      accessor: (row: TestDrive) => row.carDetails || 'N/A',
    },
    {
      header: 'Date',
      accessor: (row: TestDrive) => new Date(row.scheduledDate).toLocaleDateString(),
    },
    {
      header: 'Time',
      accessor: 'scheduledTime' as keyof TestDrive,
    },
    {
      header: 'Status',
      accessor: (row: TestDrive) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(row.status)}`}>
          {row.status.replace('_', ' ')}
        </span>
      ),
    },
    {
      header: 'Employee',
      accessor: (row: TestDrive) => row.employeeName || (
        <span className="text-gray-800 italic">Unassigned</span>
      ),
    },
    {
      header: 'Rating',
      accessor: (row: TestDrive) => renderRating(row.rating),
    },
    {
      header: 'Actions',
      accessor: (row: TestDrive) => (
        <button
          onClick={() => handleViewDetails(row)}
          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
          title="View Details"
        >
          <Eye size={16} />
        </button>
      ),
    },
  ];

  const displayData = searchMode ? searchResults : testDrivesPage?.content || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Car className="text-blue-600" />
            Test Drives Management
          </h1>
          <p className="text-gray-800">Track and manage test drive schedules across all dealerships</p>
        </div>

        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Total</div>
              <div className="text-2xl font-bold text-gray-900">{statistics.totalTestDrives}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Scheduled</div>
              <div className="text-2xl font-bold text-blue-600">{statistics.scheduled}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Completed</div>
              <div className="text-2xl font-bold text-green-600">{statistics.completed}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Cancelled</div>
              <div className="text-2xl font-bold text-red-600">{statistics.cancelled}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">No Show</div>
              <div className="text-2xl font-bold text-gray-800">{statistics.noShow}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Avg Rating</div>
              <div className="text-2xl font-bold text-yellow-600 flex items-center gap-1">
                {statistics.averageRating.toFixed(1)}
                <Star size={18} className="fill-yellow-400 text-yellow-400" />
              </div>
            </div>
          </div>
        )}

        {/* Advanced Search Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search size={20} />
            Advanced Search
          </h3>
          <form onSubmit={searchForm.handleSubmit(handleSearch)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  Phone (Optional)
                </label>
                <Input
                  {...searchForm.register('phone')}
                  placeholder="Enter phone number"
                  error={searchForm.formState.errors.phone?.message}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date From (Optional)
                </label>
                <Input
                  type="date"
                  {...searchForm.register('dateFrom')}
                  error={searchForm.formState.errors.dateFrom?.message}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date To (Optional)
                </label>
                <Input
                  type="date"
                  {...searchForm.register('dateTo')}
                  error={searchForm.formState.errors.dateTo?.message}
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dealer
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
                  {dealers.map((dealer) => (
                    <option key={dealer.id} value={dealer.id}>
                      {dealer.businessName}
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <SelectNative
                  value={filterStatus || ''}
                  onChange={(e) => {
                    const value = e.target.value as TestDriveStatus | '';
                    setFilterStatus(value || undefined);
                    setPage(0);
                  }}
                >
                  <option value="">All Status</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="NO_SHOW">No Show</option>
                </SelectNative>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date From
                </label>
                <Input
                  type="date"
                  value={filterDateFrom}
                  onChange={(e) => {
                    setFilterDateFrom(e.target.value);
                    setPage(0);
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date To
                </label>
                <Input
                  type="date"
                  value={filterDateTo}
                  onChange={(e) => {
                    setFilterDateTo(e.target.value);
                    setPage(0);
                  }}
                />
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
          {!searchMode && testDrivesPage && (
            <Pagination
              currentPage={testDrivesPage.pageNumber}
              totalPages={testDrivesPage.totalPages}
              totalElements={testDrivesPage.totalElements}
              pageSize={testDrivesPage.pageSize}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          )}
        </div>

        {/* Test Drive Details Modal */}
        <Modal
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedTestDrive(null);
          }}
          title="Test Drive Details"
          size="lg"
        >
          {selectedTestDrive && (
            <div className="space-y-6">
              {/* Test Drive Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Test Drive Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Customer:</span>
                    <p className="font-medium">{selectedTestDrive.customerName || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Car:</span>
                    <p className="font-medium">{selectedTestDrive.carDetails || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Date:</span>
                    <p className="font-medium">{new Date(selectedTestDrive.scheduledDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Time:</span>
                    <p className="font-medium">{selectedTestDrive.scheduledTime}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Status:</span>
                    <p>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(selectedTestDrive.status)}`}>
                        {selectedTestDrive.status.replace('_', ' ')}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Employee:</span>
                    <p className="font-medium">{selectedTestDrive.employeeName || 'Unassigned'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Created:</span>
                    <p className="font-medium">{new Date(selectedTestDrive.createdAt).toLocaleString()}</p>
                  </div>
                  {selectedTestDrive.rating && (
                    <div>
                      <span className="text-gray-800">Rating:</span>
                      <div className="mt-1">{renderRating(selectedTestDrive.rating)}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Feedback */}
              {selectedTestDrive.feedback && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Customer Feedback</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedTestDrive.feedback}</p>
                </div>
              )}

              {/* Status Message */}
              {selectedTestDrive.status === 'COMPLETED' && !selectedTestDrive.feedback && (
                <div className="bg-blue-50 p-3 rounded">
                  <p className="text-sm text-blue-700">Test drive completed successfully. No feedback provided.</p>
                </div>
              )}
              
              {selectedTestDrive.status === 'CANCELLED' && (
                <div className="bg-red-50 p-3 rounded">
                  <p className="text-sm text-red-700">This test drive was cancelled.</p>
                </div>
              )}
              
              {selectedTestDrive.status === 'NO_SHOW' && (
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-700">Customer did not show up for this test drive.</p>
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

export default AdminTestDrives;
