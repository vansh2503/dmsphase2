import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TrendingUp, Search, Eye, Edit2 } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Modal from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import { adminLeadService } from '@/services/leadService';
import { dealerService } from '@/services/dealerService';
import { adminEmployeeService } from '@/services/employeeService';
import { Lead, LeadStatus, Priority } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { queryKeys } from '@/utils/queryKeys';

// Search validation schema
const searchSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  phone: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;

const AdminLeads: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterDealerId, setFilterDealerId] = useState<number | undefined>();
  const [filterEmployeeId, setFilterEmployeeId] = useState<number | undefined>();
  const [filterStatus, setFilterStatus] = useState<LeadStatus | undefined>();
  const [filterPriority, setFilterPriority] = useState<Priority | undefined>();
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Lead[]>([]);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // Fetch dealers for filter
  const { data: dealers = [] } = useQuery({
    queryKey: queryKeys.dealers.all,
    queryFn: dealerService.getAll,
  });

  // Fetch employees for filter
  const { data: employees = [] } = useQuery({
    queryKey: queryKeys.employees.byDealer(filterDealerId || 0),
    queryFn: () => filterDealerId 
      ? adminEmployeeService.getAll({ dealerId: filterDealerId })
      : Promise.resolve({ content: [], pageNumber: 0, pageSize: 0, totalElements: 0, totalPages: 0, last: true }),
    enabled: !!filterDealerId,
  });

  // Fetch leads with pagination
  const { data: leadsPage, isLoading } = useQuery({
    queryKey: ['leads', page, size, filterDealerId, filterEmployeeId, filterStatus, filterPriority],
    queryFn: async () => {
      const allLeads = await adminLeadService.getAll();
      
      // Apply filters
      let filtered = allLeads;
      
      if (filterStatus) {
        filtered = filtered.filter(lead => lead.status === filterStatus);
      }
      
      if (filterPriority) {
        filtered = filtered.filter(lead => lead.priority === filterPriority);
      }
      
      if (filterEmployeeId) {
        filtered = filtered.filter(lead => lead.employeeId === filterEmployeeId);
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

  // Fetch metrics
  const { data: metrics } = useQuery({
    queryKey: ['lead-metrics'],
    queryFn: adminLeadService.getMetrics,
  });

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Edit form
  const editForm = useForm<{
    status: LeadStatus;
    priority: Priority;
    notes: string;
  }>();

  // Mutations
  const updateLeadMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      adminLeadService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['lead-metrics'] });
      toast.success('Lead updated successfully');
      setShowEditModal(false);
      setSelectedLead(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update lead');
    },
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      const results = await adminLeadService.advancedSearch({
        customerName: data.customerName,
        phone: data.phone,
      });
      setSearchResults(results);
      setSearchMode(true);
      toast.success(`Found ${results.length} lead(s)`);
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
    setFilterPriority(undefined);
    setPage(0);
    setSearchMode(false); // Exit search mode
  };

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setShowDetailsModal(true);
  };

  const handleEditLead = (lead: Lead) => {
    setSelectedLead(lead);
    editForm.reset({
      status: lead.status,
      priority: lead.priority,
      notes: lead.notes || '',
    });
    setShowEditModal(true);
  };

  const handleUpdateLead = (data: any) => {
    if (selectedLead) {
      updateLeadMutation.mutate({ id: selectedLead.id, data });
    }
  };

  // Status badge helper
  const getStatusBadge = (status: LeadStatus) => {
    const colors = {
      NEW: 'bg-blue-100 text-blue-800',
      CONTACTED: 'bg-purple-100 text-purple-800',
      QUALIFIED: 'bg-yellow-100 text-yellow-800',
      NEGOTIATION: 'bg-orange-100 text-orange-800',
      WON: 'bg-green-100 text-green-800',
      LOST: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Priority badge helper
  const getPriorityBadge = (priority: Priority) => {
    const colors = {
      LOW: 'bg-gray-100 text-gray-800',
      MEDIUM: 'bg-blue-100 text-blue-800',
      HIGH: 'bg-orange-100 text-orange-800',
      URGENT: 'bg-red-100 text-red-800',
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  // Table columns
  const columns = [
    {
      header: 'Customer',
      accessor: (row: Lead) => row.customerName || 'N/A',
    },
    {
      header: 'Car',
      accessor: (row: Lead) => row.carDetails || 'N/A',
    },
    {
      header: 'Status',
      accessor: (row: Lead) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(row.status)}`}>
          {row.status}
        </span>
      ),
    },
    {
      header: 'Priority',
      accessor: (row: Lead) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityBadge(row.priority)}`}>
          {row.priority}
        </span>
      ),
    },
    {
      header: 'Source',
      accessor: (row: Lead) => row.leadSource.replace('_', ' '),
    },
    {
      header: 'Employee',
      accessor: (row: Lead) => row.employeeName || (
        <span className="text-gray-800 italic">Unassigned</span>
      ),
    },
    {
      header: 'Created',
      accessor: (row: Lead) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      header: 'Actions',
      accessor: (row: Lead) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleViewDetails(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleEditLead(row)}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
            title="Edit"
          >
            <Edit2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const displayData = searchMode ? searchResults : leadsPage?.content || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="text-blue-600" />
            Leads Management
          </h1>
          <p className="text-gray-800">Track and manage sales pipeline across all dealerships</p>
        </div>

        {/* Metrics Cards */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Total Leads</div>
              <div className="text-2xl font-bold text-gray-900">{metrics.totalLeads}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">New</div>
              <div className="text-2xl font-bold text-blue-600">{metrics.newLeads}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Qualified</div>
              <div className="text-2xl font-bold text-yellow-600">{metrics.qualifiedLeads}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Won</div>
              <div className="text-2xl font-bold text-green-600">{metrics.wonLeads}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Lost</div>
              <div className="text-2xl font-bold text-red-600">{metrics.lostLeads}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="text-sm text-gray-800">Conversion Rate</div>
              <div className="text-2xl font-bold text-purple-600">{metrics.conversionRate.toFixed(1)}%</div>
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
                    setFilterEmployeeId(undefined);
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
                  value={filterStatus || ''}
                  onChange={(e) => {
                    const value = e.target.value as LeadStatus | '';
                    setFilterStatus(value || undefined);
                    setPage(0);
                  }}
                >
                  <option value="">All Status</option>
                  <option value="NEW">New</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="QUALIFIED">Qualified</option>
                  <option value="NEGOTIATION">Negotiation</option>
                  <option value="WON">Won</option>
                  <option value="LOST">Lost</option>
                </SelectNative>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <SelectNative
                  value={filterPriority || ''}
                  onChange={(e) => {
                    const value = e.target.value as Priority | '';
                    setFilterPriority(value || undefined);
                    setPage(0);
                  }}
                >
                  <option value="">All Priorities</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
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
          {!searchMode && leadsPage && (
            <Pagination
              currentPage={leadsPage.pageNumber}
              totalPages={leadsPage.totalPages}
              totalElements={leadsPage.totalElements}
              pageSize={leadsPage.pageSize}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          )}
        </div>

        {/* Lead Details Modal */}
        <Modal
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedLead(null);
          }}
          title="Lead Details"
          size="lg"
        >
          {selectedLead && (
            <div className="space-y-6">
              {/* Lead Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Lead Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Customer:</span>
                    <p className="font-medium">{selectedLead.customerName || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Car:</span>
                    <p className="font-medium">{selectedLead.carDetails || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Status:</span>
                    <p>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(selectedLead.status)}`}>
                        {selectedLead.status}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Priority:</span>
                    <p>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityBadge(selectedLead.priority)}`}>
                        {selectedLead.priority}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Source:</span>
                    <p className="font-medium">{selectedLead.leadSource.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Employee:</span>
                    <p className="font-medium">{selectedLead.employeeName || 'Unassigned'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Created:</span>
                    <p className="font-medium">{new Date(selectedLead.createdAt).toLocaleString()}</p>
                  </div>
                  {selectedLead.expectedCloseDate && (
                    <div>
                      <span className="text-gray-800">Expected Close:</span>
                      <p className="font-medium">{new Date(selectedLead.expectedCloseDate).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {selectedLead.notes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedLead.notes}</p>
                </div>
              )}

              {/* Lost Reason */}
              {selectedLead.status === 'LOST' && selectedLead.lostReason && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Lost Reason</h4>
                  <p className="text-sm text-red-700 bg-red-50 p-3 rounded">{selectedLead.lostReason}</p>
                </div>
              )}
            </div>
          )}
        </Modal>

        {/* Edit Lead Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedLead(null);
          }}
          title="Edit Lead"
          size="md"
        >
          <form onSubmit={editForm.handleSubmit(handleUpdateLead)} className="space-y-4">
            <SelectNative
              label="Status"
              required
              {...editForm.register('status')}
            >
              <option value="NEW">New</option>
              <option value="CONTACTED">Contacted</option>
              <option value="QUALIFIED">Qualified</option>
              <option value="NEGOTIATION">Negotiation</option>
              <option value="WON">Won</option>
              <option value="LOST">Lost</option>
            </SelectNative>

            <SelectNative
              label="Priority"
              required
              {...editForm.register('priority')}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </SelectNative>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                {...editForm.register('notes')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="Add notes..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedLead(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={updateLeadMutation.isPending}>
                {updateLeadMutation.isPending ? 'Updating...' : 'Update Lead'}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default AdminLeads;
