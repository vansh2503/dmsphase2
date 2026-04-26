import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Plus, Search, Edit, UserCog, Trash2, Shield } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Table from '@/components/common/Table';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SelectNative from '@/components/common/SelectNative';
import Modal from '@/components/common/Modal';
import Pagination from '@/components/common/Pagination';
import { adminEmployeeService } from '@/services/employeeService';
import { dealerService } from '@/services/dealerService';
import { Employee, CreateEmployeeRequest, UpdateEmployeeRequest, Role } from '@/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast, { Toaster } from 'react-hot-toast';

// Validation Schemas
const createEmployeeSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  designation: z.string().min(1, 'Designation is required'),
  dealerId: z.number().min(1, 'Please select a dealer'),
  salary: z.number().optional(),
});

const updateEmployeeSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  designation: z.string().min(1, 'Designation is required'),
  salary: z.number().optional(),
});

const searchSchema = z.object({
  name: z.string().min(1, 'Name is required for search'),
  dealerId: z.preprocess(
    (val) => {
      // Convert empty string or invalid values to undefined
      if (val === '' || val === null || val === undefined) return undefined;
      const num = Number(val);
      return isNaN(num) || num <= 0 ? undefined : num;
    },
    z.number().min(1, 'Dealer is required for search')
  ),
  email: z.string().optional(),
});

type CreateEmployeeForm = z.infer<typeof createEmployeeSchema>;
type UpdateEmployeeForm = z.infer<typeof updateEmployeeSchema>;
type SearchForm = z.infer<typeof searchSchema>;

const AdminEmployees: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [filterDealerId, setFilterDealerId] = useState<number | undefined>();
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<Employee[]>([]);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  // Fetch dealers for dropdowns
  const { data: dealers = [] } = useQuery({
    queryKey: ['dealers-all'],
    queryFn: dealerService.getAll,
  });

  // Fetch employees with pagination and filtering
  const { data: employeesPage, isLoading } = useQuery({
    queryKey: ['admin-employees', page, size, filterDealerId],
    queryFn: () =>
      adminEmployeeService.getAll({
        page,
        size,
        dealerId: filterDealerId,
      }),
    enabled: !searchMode,
  });

  // Forms
  const createForm = useForm<CreateEmployeeForm>({
    resolver: zodResolver(createEmployeeSchema),
  });

  const updateForm = useForm<UpdateEmployeeForm>({
    resolver: zodResolver(updateEmployeeSchema),
  });

  const searchForm = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  const [reassignDealerId, setReassignDealerId] = useState<number>(0);

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: CreateEmployeeRequest) => adminEmployeeService.create(data),
    onSuccess: () => {
      toast.success('Employee created successfully');
      setShowAddModal(false);
      createForm.reset();
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create employee');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateEmployeeRequest }) =>
      adminEmployeeService.update(id, data),
    onSuccess: () => {
      toast.success('Employee updated successfully');
      setShowEditModal(false);
      setSelectedEmployee(null);
      updateForm.reset();
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update employee');
    },
  });

  const reassignMutation = useMutation({
    mutationFn: ({ id, newDealerId }: { id: number; newDealerId: number }) =>
      adminEmployeeService.reassign(id, newDealerId),
    onSuccess: () => {
      toast.success('Employee reassigned successfully');
      setShowReassignModal(false);
      setSelectedEmployee(null);
      setReassignDealerId(0);
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reassign employee');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => {
      return adminEmployeeService.toggleStatus(id, isActive);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
      toast.success('Status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminEmployeeService.delete(id),
    onSuccess: () => {
      toast.success('Employee deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete employee');
    },
  });

  const updateRolesMutation = useMutation({
    mutationFn: ({ id, roles }: { id: number; roles: string[] }) =>
      adminEmployeeService.updateRoles(id, roles),
    onSuccess: () => {
      toast.success('Roles updated successfully');
      setShowRolesModal(false);
      setSelectedEmployee(null);
      setSelectedRoles([]);
      queryClient.invalidateQueries({ queryKey: ['admin-employees'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update roles');
    },
  });

  // Handlers
  const handleCreate = (data: CreateEmployeeForm) => {
    createMutation.mutate(data as CreateEmployeeRequest);
  };

  const handleUpdate = (data: UpdateEmployeeForm) => {
    if (selectedEmployee) {
      updateMutation.mutate({ id: selectedEmployee.id, data: data as UpdateEmployeeRequest });
    }
  };

  const handleReassign = () => {
    if (selectedEmployee && reassignDealerId > 0) {
      reassignMutation.mutate({ id: selectedEmployee.id, newDealerId: reassignDealerId });
    }
  };

  const handleDelete = (employee: Employee) => {
    if (window.confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
      deleteMutation.mutate(employee.id);
    }
  };

  const handleToggleStatus = (employee: Employee) => {
    toggleStatusMutation.mutate({ id: employee.id, isActive: !employee.isActive });
  };

  const handleSearch = async (data: SearchForm) => {
    try {
      console.log('Search form data:', data);
      console.log('Searching with - name:', data.name, 'dealerId:', data.dealerId, 'email:', data.email);
      
      const results = await adminEmployeeService.advancedSearch(
        data.name,
        data.dealerId,
        data.email || undefined
      );
      
      console.log('Search results:', results);
      setSearchResults(results);
      setSearchMode(true);
      toast.success(`Found ${results.length} employee(s)`);
    } catch (error: any) {
      console.error('Search error:', error);
      toast.error(error.response?.data?.message || 'Search failed');
    }
  };

  const handleClearSearch = () => {
    setSearchMode(false);
    setSearchResults([]);
    searchForm.reset();
  };

  const openEditModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    updateForm.reset({
      firstName: employee.firstName,
      lastName: employee.lastName,
      phone: employee.phone,
      designation: employee.designation,
      salary: employee.salary,
    });
    setShowEditModal(true);
  };

  const openReassignModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setReassignDealerId(employee.dealerId);
    setShowReassignModal(true);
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

  // Table columns
  const columns = [
    {
      header: 'Name',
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
      header: 'Dealer',
      accessor: 'dealerName' as keyof Employee,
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
      accessor: (row: Employee) => {
        const isUpdating = toggleStatusMutation.isPending && toggleStatusMutation.variables?.id === row.id;
        return (
          <button
            onClick={() => handleToggleStatus(row)}
            disabled={isUpdating}
            className={`
              px-3 py-1 rounded-full text-xs font-semibold cursor-pointer
              transition-all duration-200 border-2
              hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed
              ${
                row.isActive
                  ? 'bg-green-50 text-green-700 border-green-500 hover:bg-green-100'
                  : 'bg-red-50 text-red-700 border-red-500 hover:bg-red-100'
              }
            `}
            title="Click to toggle status"
          >
            {isUpdating ? 'Updating...' : (row.isActive ? 'Active' : 'Inactive')}
          </button>
        );
      },
    },
    {
      header: 'Actions',
      accessor: (row: Employee) => (
        <div className="flex gap-2">
          <button
            onClick={() => openEditModal(row)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="Edit"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => openRolesModal(row)}
            className="p-1 text-purple-600 hover:bg-purple-50 rounded"
            title="Manage Roles"
          >
            <Shield size={18} />
          </button>
          <button
            onClick={() => openReassignModal(row)}
            className="p-1 text-orange-600 hover:bg-orange-50 rounded"
            title="Reassign"
          >
            <UserCog size={18} />
          </button>
          <button
            onClick={() => handleDelete(row)}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  const displayData = searchMode ? searchResults : employeesPage?.content || [];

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
            <p className="text-gray-800">Manage employees across all dealerships</p>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  Dealer <span className="text-red-500">*</span>
                </label>
                <SelectNative
                  {...searchForm.register('dealerId', { valueAsNumber: true })}
                  error={searchForm.formState.errors.dealerId?.message}
                >
                  <option value="">Select Dealer</option>
                  {dealers.map((dealer) => (
                    <option key={dealer.id} value={dealer.id}>
                      {dealer.businessName}
                    </option>
                  ))}
                </SelectNative>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email (Optional)
                </label>
                <Input
                  {...searchForm.register('email')}
                  type="email"
                  placeholder="Enter email to refine"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="primary">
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

        {/* Filter by Dealer */}
        {!searchMode && (
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">Filter by Dealer:</label>
              <SelectNative
                value={filterDealerId || ''}
                onChange={(e) => {
                  setFilterDealerId(e.target.value ? Number(e.target.value) : undefined);
                  setPage(0);
                }}
                className="w-64"
              >
                <option value="">All Dealers</option>
                {dealers.map((dealer) => (
                  <option key={dealer.id} value={dealer.id}>
                    {dealer.businessName}
                  </option>
                ))}
              </SelectNative>
              {filterDealerId && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilterDealerId(undefined);
                    setPage(0);
                  }}
                >
                  Clear Filter
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-lg shadow">
          <Table
            data={displayData}
            columns={columns}
            isLoading={isLoading}
          />
          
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
        </div>

        {/* Add Employee Modal */}
        <Modal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            createForm.reset();
          }}
          title="Add New Employee"
        >
          <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                {...createForm.register('firstName')}
                error={createForm.formState.errors.firstName?.message}
                required
              />
              <Input
                label="Last Name"
                {...createForm.register('lastName')}
                error={createForm.formState.errors.lastName?.message}
                required
              />
            </div>
            <Input
              label="Email"
              type="email"
              {...createForm.register('email')}
              error={createForm.formState.errors.email?.message}
              required
            />
            <Input
              label="Phone"
              {...createForm.register('phone')}
              error={createForm.formState.errors.phone?.message}
              placeholder="10 digits"
              required
            />
            <Input
              label="Password"
              type="password"
              {...createForm.register('password')}
              error={createForm.formState.errors.password?.message}
              required
            />
            <Input
              label="Designation"
              {...createForm.register('designation')}
              error={createForm.formState.errors.designation?.message}
              required
            />
            <SelectNative
              label="Assign to Dealer"
              {...createForm.register('dealerId', { valueAsNumber: true })}
              error={createForm.formState.errors.dealerId?.message}
              required
            >
              <option value="">Select Dealer</option>
              {dealers.map((dealer) => (
                <option key={dealer.id} value={dealer.id}>
                  {dealer.businessName}
                </option>
              ))}
            </SelectNative>
            <Input
              label="Salary (Optional)"
              type="number"
              {...createForm.register('salary', { valueAsNumber: true })}
              error={createForm.formState.errors.salary?.message}
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowAddModal(false);
                  createForm.reset();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={createMutation.isPending}>
                Create Employee
              </Button>
            </div>
          </form>
        </Modal>

        {/* Edit Employee Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedEmployee(null);
            updateForm.reset();
          }}
          title="Edit Employee"
        >
          <form onSubmit={updateForm.handleSubmit(handleUpdate)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                {...updateForm.register('firstName')}
                error={updateForm.formState.errors.firstName?.message}
                required
              />
              <Input
                label="Last Name"
                {...updateForm.register('lastName')}
                error={updateForm.formState.errors.lastName?.message}
                required
              />
            </div>
            <Input
              label="Phone"
              {...updateForm.register('phone')}
              error={updateForm.formState.errors.phone?.message}
              required
            />
            <Input
              label="Designation"
              {...updateForm.register('designation')}
              error={updateForm.formState.errors.designation?.message}
              required
            />
            <Input
              label="Salary (Optional)"
              type="number"
              {...updateForm.register('salary', { valueAsNumber: true })}
              error={updateForm.formState.errors.salary?.message}
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedEmployee(null);
                  updateForm.reset();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={updateMutation.isPending}>
                Update Employee
              </Button>
            </div>
          </form>
        </Modal>

        {/* Reassign Employee Modal */}
        <Modal
          isOpen={showReassignModal}
          onClose={() => {
            setShowReassignModal(false);
            setSelectedEmployee(null);
            setReassignDealerId(0);
          }}
          title="Reassign Employee"
        >
          <div className="space-y-4">
            {selectedEmployee && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-800">Employee:</p>
                <p className="font-semibold">
                  {selectedEmployee.firstName} {selectedEmployee.lastName}
                </p>
                <p className="text-sm text-gray-800 mt-2">Current Dealer:</p>
                <p className="font-semibold">{selectedEmployee.dealerName}</p>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select New Dealer <span className="text-red-500">*</span>
              </label>
              <SelectNative
                value={reassignDealerId}
                onChange={(e) => setReassignDealerId(Number(e.target.value))}
              >
                <option value="">Select Dealer</option>
                {dealers
                  .filter((d) => d.id !== selectedEmployee?.dealerId)
                  .map((dealer) => (
                    <option key={dealer.id} value={dealer.id}>
                      {dealer.businessName}
                    </option>
                  ))}
              </SelectNative>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowReassignModal(false);
                  setSelectedEmployee(null);
                  setReassignDealerId(0);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleReassign}
                isLoading={reassignMutation.isPending}
                disabled={reassignDealerId === 0}
              >
                Reassign Employee
              </Button>
            </div>
          </div>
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

export default AdminEmployees;
