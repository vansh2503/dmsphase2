/**
 * Centralized query keys for TanStack Query
 * Provides type-safe and consistent query key structure
 */

export const queryKeys = {
  // Dashboard
  dashboard: {
    all: ['dashboard'] as const,
    stats: (filters: Record<string, any>) => [...queryKeys.dashboard.all, 'stats', filters] as const,
  },

  // Customers
  customers: {
    all: ['customers'] as const,
    lists: () => [...queryKeys.customers.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.customers.lists(), filters] as const,
    details: () => [...queryKeys.customers.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.customers.details(), id] as const,
    history: (id: number) => [...queryKeys.customers.detail(id), 'history'] as const,
  },

  // Inventory
  inventory: {
    all: ['inventory'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.inventory.all, 'list', filters] as const,
    available: (filters: Record<string, any>) => [...queryKeys.inventory.all, 'available', filters] as const,
    masterCars: {
      all: ['inventory', 'master-cars'] as const,
      lists: () => [...queryKeys.inventory.masterCars.all, 'list'] as const,
      list: (filters: Record<string, any>) => [...queryKeys.inventory.masterCars.lists(), filters] as const,
      detail: (id: number) => [...queryKeys.inventory.masterCars.all, 'detail', id] as const,
    },
    allocations: {
      all: ['inventory', 'allocations'] as const,
      lists: () => [...queryKeys.inventory.allocations.all, 'list'] as const,
      list: (filters: Record<string, any>) => [...queryKeys.inventory.allocations.lists(), filters] as const,
    },
    requests: {
      all: ['inventory', 'requests'] as const,
      lists: () => [...queryKeys.inventory.requests.all, 'list'] as const,
      list: (filters: Record<string, any>) => [...queryKeys.inventory.requests.lists(), filters] as const,
      detail: (id: number) => [...queryKeys.inventory.requests.all, 'detail', id] as const,
    },
  },

  // Master Cars
  masterCars: {
    all: ['master-cars'] as const,
    lists: () => [...queryKeys.masterCars.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.masterCars.lists(), filters] as const,
    detail: (id: number) => [...queryKeys.masterCars.all, 'detail', id] as const,
  },

  // Inventory Requests
  inventoryRequests: {
    all: ['inventory-requests'] as const,
    lists: () => [...queryKeys.inventoryRequests.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.inventoryRequests.lists(), filters] as const,
    detail: (id: number) => [...queryKeys.inventoryRequests.all, 'detail', id] as const,
  },

  // Leads
  leads: {
    all: ['leads'] as const,
    lists: () => [...queryKeys.leads.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.leads.lists(), filters] as const,
    details: () => [...queryKeys.leads.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.leads.details(), id] as const,
    metrics: (filters: Record<string, any>) => [...queryKeys.leads.all, 'metrics', filters] as const,
  },

  // Test Drives
  testDrives: {
    all: ['test-drives'] as const,
    lists: () => [...queryKeys.testDrives.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.testDrives.lists(), filters] as const,
    details: () => [...queryKeys.testDrives.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.testDrives.details(), id] as const,
    statistics: (filters: Record<string, any>) => [...queryKeys.testDrives.all, 'statistics', filters] as const,
  },

  // Bookings
  bookings: {
    all: ['bookings'] as const,
    lists: () => [...queryKeys.bookings.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.bookings.lists(), filters] as const,
    details: () => [...queryKeys.bookings.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.bookings.details(), id] as const,
    statistics: (filters: Record<string, any>) => [...queryKeys.bookings.all, 'statistics', filters] as const,
  },

  // Reports
  reports: {
    all: ['reports'] as const,
    revenue: (filters: Record<string, any>) => [...queryKeys.reports.all, 'revenue', filters] as const,
    sales: (filters: Record<string, any>) => [...queryKeys.reports.all, 'sales', filters] as const,
    dealerPerformance: (filters: Record<string, any>) => [...queryKeys.reports.all, 'dealer-performance', filters] as const,
    employeePerformance: (filters: Record<string, any>) => [...queryKeys.reports.all, 'employee-performance', filters] as const,
    inventoryReport: (filters: Record<string, any>) => [...queryKeys.reports.all, 'inventory-report', filters] as const,
  },

  // Dealers
  dealers: {
    all: ['dealers'] as const,
    lists: () => [...queryKeys.dealers.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.dealers.lists(), filters] as const,
    detail: (id: number) => [...queryKeys.dealers.all, 'detail', id] as const,
  },

  // Employees
  employees: {
    all: ['employees'] as const,
    lists: () => [...queryKeys.employees.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.employees.lists(), filters] as const,
    detail: (id: number) => [...queryKeys.employees.all, 'detail', id] as const,
    byDealer: (dealerId: number) => [...queryKeys.employees.all, 'by-dealer', dealerId] as const,
  },
};
