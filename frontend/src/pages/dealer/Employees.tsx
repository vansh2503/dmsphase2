import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Modal from '@/components/common/Modal';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Pagination from '@/components/common/Pagination';
import EmployeeForm from '@/components/forms/EmployeeForm';
import { employeeService } from '@/services/employeeService';
import { Employee, Role } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';
import { Users, Plus, Edit2, Eye, Search, Power, Shield } from 'lucide-react';
import { queryKeys } from '@/utils/queryKeys';

// Search validation schema
const searchSchema = z.object({
  name: z.string().min(1, 'Name is required for search'),
  email: z.string().optional(),
});

type SearchForm = z.infer<typeof searchSchema>;


const DealerEmployees: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  
  // Filters
  const [filterStatus, setFilterStatus] = useState<boolean | undefined>();
  
  // Search
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Employee[]>([]);
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  // Fetch employees with pagination
  const { data: employeesPage, isLoading, error, isError } = useQuery({
    queryKey: queryKeys.employees.list({ page, size, isActive: filterStatus }),
    queryFn: () => employeeService.getPaginated({ page, size }),
    enabled: !searchMode,
    retry: 1,
  });

  // Log for debugging
  React.useEffect(() => {
    if (isError) {
      console.error('Error fetching employees:', error);
    }
    if (employeesPage) {
      console.log('Employees data:', employeesPage);
    }
  }, [employeesPage, isError, error]);

  // Search form
  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: employeeService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      toast.success('Employee added successfully');
      setIsModalOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add employee');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => employeeService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      toast.success('Employee updated successfully');
      setIsModalOpen(false);
      setSelectedEmployee(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update employee');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => 
      employeeService.toggleStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      toast.success('Employee status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });

  const updateRolesMutation = useMutation({
    mutationFn: ({ id, roles }: { id: number; roles: string[] }) =>
      employeeService.updateRoles(id, roles),
    onSuccess: () => {
      toast.success('Roles updated successfully');
      setShowRolesModal(false);
      setSelectedEmployee(null);
      setSelectedRoles([]);
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update roles');
    },
  });

  // Handlers
  const handleSearch = async (data: SearchForm) => {
    try {
      const results = await employeeService.search(data.name);
      
      // Apply email filter if provided
      let filtered = results;
      if (data.email) {
        filtered = results.filter(emp => 
          emp.email?.toLowerCase().includes(data.email!.toLowerCase())
        );
      }
      
      setSearchResults(filtered);
      setSearchMode(true);
      toast.success(`Found ${filtered.length} employee(s)`);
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
    setSearchMode(false); // Exit search mode
  };

  const handleSubmit = (data: any) => {
    if (selectedEmployee) {
      updateMutation.mutate({ id: selectedEmployee.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const handleViewDetails = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowDetailsModal(true);
  };

  const handleToggleStatus = (employee: Employee) => {
    if (window.confirm(`Are you sure you want to ${employee.isActive ? 'deactivate' : 'activate'} this employee?`)) {
      toggleStatusMutation.mutate({ id: employee.id, isActive: !employee.isActive });
    }
  };

  const handleAddNew = () => {
    setSelectedEmployee(null);
    setIsModalOpen(true);
  };

  const openRolesModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setSelectedRoles(employee.roles || [employee.role || 'EMPLOYEE']);
    setShowRolesModal(true);
  };

  const handleUpdateRoles = () => {
    if (selectedEmployee && selectedRoles.length > 0) {
      updateRolesMutation.mutate({ id: selectedEmployee.id, roles: selectedRoles });
    } else {
      toast.error('Please select at least one role');
    }
  };

  const toggleRole = (role: string) => {
    setSelectedRoles(prev => {
      if (prev.includes(role)) {
        // Don't allow removing the last role
        if (prev.length === 1) {
          toast.error('Employee must have at least one role');
          return prev;
        }
        return prev.filter(r => r !== role);
      } else {
        return [...prev, role];
      }
    });
  };

  // Apply client-side filtering for status
  const applyFilters = (data: Employee[]) => {
    let filtered = data;
    
    if (filterStatus !== undefined) {
      filtered = filtered.filter(emp => emp.isActive === filterStatus);
    }
    
    return filtered;
  };

  // Table columns
  const columns = [
    {
      header: 'Employee',
      accessor: (row: Employee) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.firstName} {row.lastName}
          </div>
          <div className="text-sm text-gray-700">{row.employeeCode}</div>
        </div>
      ),
    },
    {
      header: 'Email',
      accessor: 'email' as keyof Employee,
    },
    {
      header: 'Phone',
      accessor: 'phone' as keyof Employee,
    },
    {
      header: 'Designation',
      accessor: 'designation' as keyof Employee,
    },
    {
      header: 'Roles',
      accessor: (row: Employee) => {
        const roles = row.roles || [row.role || 'EMPLOYEE'];
        return (
          <div className="flex flex-wrap gap-1">
            {roles.map((role) => (
              <span
                key={role}
                className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800"
              >
                {role}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessor: (row: Employee) => (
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
      accessor: (row: Employee) => (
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
            onClick={() => openRolesModal(row)}
            className="p-1 text-purple-600 hover:bg-purple-50 rounded"
            title="Manage Roles"
          >
            <Shield size={16} />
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
    : applyFilters(employeesPage?.content || []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="text-blue-600" />
              Employees Management
            </h1>
            <p className="text-gray-800">Manage your dealership employees</p>
          </div>
          <Button variant="primary" onClick={handleAddNew}>
            <Plus size={20} />
            Add Employee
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
                  placeholder="Enter employee name"
                  error={searchForm.formState.errors.name?.message}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email (Optional)
                </label>
                <Input
                  {...searchForm.register('email')}
                  placeholder="Enter email address"
                  error={searchForm.formState.errors.email?.message}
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
          {isError && (
            <div className="p-6 text-center">
              <p className="text-red-600 font-medium">Failed to load employees</p>
              <p className="text-sm text-gray-600 mt-2">
                {error instanceof Error ? error.message : 'Please try logging in again'}
              </p>
              <Button 
                variant="primary" 
                onClick={() => window.location.href = '/login'}
                className="mt-4"
              >
                Go to Login
              </Button>
            </div>
          )}
          {!isError && (
            <>
              <Table data={displayData} columns={columns} isLoading={isLoading} />

              {/* Pagination */}
              {!searchMode && employeesPage && (
                <Pagination
                  currentPage={employeesPage.pageNumber}
                  totalPages={employeesPage.totalPages}
                  totalElements={employeesPage.totalElements}
                  pageSize={employeesPage.pageSize}
                  onPageChange={setPage}
                  isLoading={isLoading}
                />
              )}
            </>
          )}
        </div>

        {/* Employee Details Modal */}
        <Modal
          isOpen={showDetailsModal}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedEmployee(null);
          }}
          title="Employee Details"
        >
          {selectedEmployee && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Employee Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-800">Name:</span>
                    <p className="font-medium">
                      {selectedEmployee.firstName} {selectedEmployee.lastName}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Code:</span>
                    <p className="font-medium">{selectedEmployee.employeeCode}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Email:</span>
                    <p className="font-medium">{selectedEmployee.email || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Phone:</span>
                    <p className="font-medium">{selectedEmployee.phone}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Designation:</span>
                    <p className="font-medium">{selectedEmployee.designation}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Salary:</span>
                    <p className="font-medium">₹{selectedEmployee.salary.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-800">Date of Joining:</span>
                    <p className="font-medium">
                      {new Date(selectedEmployee.dateOfJoining).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-800">Status:</span>
                    <p>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          selectedEmployee.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {selectedEmployee.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedEmployee(null);
          }}
          title={selectedEmployee ? 'Edit Employee' : 'Add New Employee'}
          size="lg"
        >
          <EmployeeForm
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsModalOpen(false);
              setSelectedEmployee(null);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
            isEdit={!!selectedEmployee}
            initialData={selectedEmployee ? {
              firstName: selectedEmployee.firstName,
              lastName: selectedEmployee.lastName,
              email: selectedEmployee.email || '',
              phone: selectedEmployee.phone,
              designation: selectedEmployee.designation,
              dateOfJoining: selectedEmployee.dateOfJoining,
              salary: selectedEmployee.salary,
            } : undefined}
          />
        </Modal>

        {/* Manage Roles Modal */}
        <Modal
          isOpen={showRolesModal}
          onClose={() => {
            setShowRolesModal(false);
            setSelectedEmployee(null);
            setSelectedRoles([]);
          }}
          title="Manage Employee Roles"
        >
          <div className="space-y-4">
            {selectedEmployee && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-800">Employee:</p>
                <p className="font-semibold">
                  {selectedEmployee.firstName} {selectedEmployee.lastName}
                </p>
                <p className="text-sm text-gray-800 mt-2">Email:</p>
                <p className="font-semibold">{selectedEmployee.email}</p>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Roles <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {Object.values(Role).map((role) => (
                  <label
                    key={role}
                    className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role)}
                      onChange={() => toggleRole(role)}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <div className="flex-1">
                      <span className="font-medium text-gray-900">{role}</span>
                      <p className="text-xs text-gray-600">
                        {role === 'ADMIN' && 'Full system access'}
                        {role === 'DEALER' && 'Dealer management access'}
                        {role === 'EMPLOYEE' && 'Employee level access'}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        selectedRoles.includes(role)
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {selectedRoles.includes(role) ? 'Selected' : 'Not Selected'}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-600 mt-2">
                * Employee must have at least one role
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowRolesModal(false);
                  setSelectedEmployee(null);
                  setSelectedRoles([]);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateRoles}
                isLoading={updateRolesMutation.isPending}
                disabled={selectedRoles.length === 0}
              >
                Update Roles
              </Button>
            </div>
          </div>
        </Modal>
      </div>
      <Toaster position="top-right" />
    </DashboardLayout>
  );
};

export default DealerEmployees;
