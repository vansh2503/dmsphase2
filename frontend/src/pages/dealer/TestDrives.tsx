import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import { testDriveService } from '@/services/testDriveService';
import { TestDrive, TestDriveStatus } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { Car, Search, Filter, Eye, Star } from 'lucide-react';
import Pagination from '@/components/common/Pagination';

// Search validation schema
const searchSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  date: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

const DealerTestDrives: React.FC = () => {
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterStatus, setFilterStatus] = useState<TestDriveStatus | undefined>();
  const [filterDateFrom, setFilterDateFrom] = useState<string>('');
  const [filterDateTo, setFilterDateTo] = useState<string>('');
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<TestDrive[]>([]);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedTestDrive, setSelectedTestDrive] = useState<TestDrive | null>(null);

  // Fetch test drives with pagination
  const { data: testDrivesPage, isLoading } = useQuery({
    queryKey: ['test-drives', page, size, filterStatus, filterDateFrom, filterDateTo],
    queryFn: async () => {
      const allTestDrives = await testDriveService.getAll();
      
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
    queryFn: async () => {
      const testDrives = await testDriveService.getAll();
      const totalTestDrives = testDrives.length;
      const scheduled = testDrives.filter(td => td.status === 'SCHEDULED').length;
      const completed = testDrives.filter(td => td.status === 'COMPLETED').length;
      const cancelled = testDrives.filter(td => td.status === 'CANCELLED').length;
      const completionRate = totalTestDrives > 0 ? (completed / totalTestDrives) * 100 : 0;
      
      const ratingsSum = testDrives
        .filter(td => td.rating !== null && td.rating !== undefined)
        .reduce((sum, td) => sum + (td.rating || 0), 0);
      const ratingsCount = testDrives.filter(td => td.rating !== null && td.rating !== undefined).length;
      const averageRating = ratingsCount > 0 ? ratingsSum / ratingsCount : 0;
      
      return {
        totalTestDrives,
        scheduled,
        completed,
        cancelled,
        completionRate,
        averageRating,
      };
    },
  });

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      const allTestDrives = await testDriveService.getAll();
      
      // Filter by customer name
      let results = allTestDrives.filter(td => 
        td.customerName?.toLowerCase().includes(data.customerName.toLowerCase())
      );
      
      // Filter by date if provided
      if (data.date) {
        results = results.filter(td => 
          td.scheduledDate === data.date
        );
      }
      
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
    setFilterStatus(undefined);
    setFilterDateFrom('');
    setFilterDateTo('');
    setPage(0);
    setSearchMode(false);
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

  // Table columns
  const columns = [
    {
      header: 'Customer',
      accessor: (row: TestDrive) => row.customerName || 'N/A',
    },
    {
      header: 'Vehicle',
      accessor: (row: TestDrive) => row.carDetails || 'N/A',
    },
    {
      header: 'Employee',
      accessor: (row: TestDrive) => row.employeeName || 'Unassigned',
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
      header: 'Rating',
      accessor: (row: TestDrive) => (
        row.rating ? (
          <div className="flex items-center gap-1">
            <Star size={14} className="text-yellow-500 fill-yellow-500" />
            <span className="text-sm font-medium">{row.rating}</span>
          </div>
        ) : (
          <span className="text-gray-800 text-sm">-</span>
        )
      ),
    },
    {
      header: 'Actions',
      accessor: (row: TestDrive) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewDetails(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <Eye size={16} />
          </button>
        </div>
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
            Test Drives
          </h1>
          <p className="text-gray-800">View test drives for your dealership</p>
        </div>

        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Total Test Drives</div>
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
              <div className="text-sm text-gray-800">Completion Rate</div>
              <div className="text-2xl font-bold text-purple-600">{statistics.completionRate.toFixed(1)}%</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Avg Rating</div>
              <div className="text-2xl font-bold text-yellow-600 flex items-center gap-1">
                <Star size={20} className="fill-yellow-600" />
                {statistics.averageRating.toFixed(1)}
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
                  Date (Optional)
                </label>
                <Input
                  type="date"
                  {...searchForm.register('date')}
                  error={searchForm.formState.errors.date?.message}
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
        >
          {selectedTestDrive && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Test Drive Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Customer:</span>
                    <p className="font-medium">{selectedTestDrive.customerName || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Vehicle:</span>
                    <p className="font-medium">{selectedTestDrive.carDetails || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Employee:</span>
                    <p className="font-medium">{selectedTestDrive.employeeName || 'Unassigned'}</p>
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
                    <span className="text-gray-800">Date:</span>
                    <p className="font-medium">{new Date(selectedTestDrive.scheduledDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Time:</span>
                    <p className="font-medium">{selectedTestDrive.scheduledTime}</p>
                  </div>
                  {selectedTestDrive.rating && (
                    <div>
                      <span className="text-gray-800">Rating:</span>
                      <p className="font-medium flex items-center gap-1">
                        <Star size={16} className="text-yellow-500 fill-yellow-500" />
                        {selectedTestDrive.rating} / 5
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {selectedTestDrive.notes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedTestDrive.notes}</p>
                </div>
              )}

              {selectedTestDrive.feedback && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Feedback</h4>
                  <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded">{selectedTestDrive.feedback}</p>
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

export default DealerTestDrives;
