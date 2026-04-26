// ============================================
// ENUMS
// ============================================

export enum Role {
  ADMIN = 'ADMIN',
  DEALER = 'DEALER',
  EMPLOYEE = 'EMPLOYEE',
}

export enum FuelType {
  PETROL = 'PETROL',
  DIESEL = 'DIESEL',
  ELECTRIC = 'ELECTRIC',
  HYBRID = 'HYBRID',
  CNG = 'CNG',
}

export enum Transmission {
  MANUAL = 'MANUAL',
  AUTOMATIC = 'AUTOMATIC',
  CVT = 'CVT',
  DCT = 'DCT',
}

export enum CarStatus {
  AVAILABLE = 'AVAILABLE',
  SOLD = 'SOLD',
  RESERVED = 'RESERVED',
  MAINTENANCE = 'MAINTENANCE',
}

export enum ConditionType {
  NEW = 'NEW',
  USED = 'USED',
}

export enum LeadSource {
  WALK_IN = 'WALK_IN',
  PHONE = 'PHONE',
  EMAIL = 'EMAIL',
  WEBSITE = 'WEBSITE',
  REFERRAL = 'REFERRAL',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
}

export enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  NEGOTIATION = 'NEGOTIATION',
  WON = 'WON',
  LOST = 'LOST',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum TestDriveStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
  REFUNDED = 'REFUNDED',
}

export enum DeliveryStatus {
  PENDING = 'PENDING',
  READY = 'READY',
  DELIVERED = 'DELIVERED',
}

export enum PaymentMode {
  CASH = 'CASH',
  CARD = 'CARD',
  UPI = 'UPI',
  BANK_TRANSFER = 'BANK_TRANSFER',
  LOAN = 'LOAN',
  CHEQUE = 'CHEQUE',
}

export enum InventoryRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  FULFILLED = 'FULFILLED',
}

// ============================================
// ENTITIES
// ============================================

export interface User {
  id: number;
  uuid: string;
  email: string;
  role: Role; // Primary role (for backward compatibility)
  roles?: Role[]; // All roles (for multiple roles support)
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  lastLogin: string | null;
}

export interface Dealer {
  id: number;
  userId: number;
  dealerCode: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  gstNumber: string;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: number;
  userId: number;
  dealerId: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  phone: string;
  designation: string;
  dateOfJoining: string;
  salary: number;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed
  fullName?: string;
  email?: string;
  dealerName?: string;
  // Role information
  role?: string; // Primary role
  roles?: string[]; // All roles
}

export interface Customer {
  id: number;
  dealerId: number;
  employeeId: number | null;
  customerCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  alternatePhone: string | null;
  address: string;
  city: string;
  state: string;
  pincode: string;
  dateOfBirth: string | null;
  occupation: string | null;
  annualIncome: number | null;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  // Computed
  fullName?: string;
  employeeName?: string;
}

export interface MasterCar {
  id: number;
  make: string;
  model: string;
  variant: string;
  year: number;
  fuelType: FuelType;
  transmission: Transmission;
  basePrice: number;
  totalStock: number;
  globalStock: number; // Alias for totalStock (kept for backward compatibility)
  availableStock: number; // Stock available for allocation (decreases after allocation)
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DealerInventory {
  id: number;
  dealerId: number;
  masterCarId: number;
  vinNumber: string;
  color: string;
  mileage: number;
  price: number;
  conditionType: ConditionType;
  status: CarStatus;
  purchaseDate: string | null;
  registrationNumber: string | null;
  insuranceExpiry: string | null;
  description: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  // Populated from master_cars
  make?: string;
  model?: string;
  variant?: string;
  year?: number;
  fuelType?: FuelType;
  transmission?: Transmission;
}

export interface DealerAllocation {
  id: number;
  dealerId: number;
  dealerName?: string;
  masterCarId: number;
  carFullName?: string;
  quantityAssigned: number;
  quantityAvailable: number;
  quantitySold: number;
  make?: string;
  model?: string;
  variant?: string;
  year?: number;
  price: number;
  updatedAt: string;
}

export interface InventoryRequest {
  id: number;
  dealerId: number;
  masterCarId: number;
  quantity: number;
  status: InventoryRequestStatus;
  requestedDate: string;
  approvedDate: string | null;
  notes: string | null;
  adminNotes: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  // Populated
  masterCar?: MasterCar;
  dealerName?: string;
  carName?: string;
  carVariant?: string;
  requestedQuantity?: number;
  approvedQuantity?: number;
  processedDate?: string | null;
  dealerNotes?: string | null;
}

export interface Lead {
  id: number;
  dealerId: number;
  employeeId: number | null;
  customerId: number | null;
  carId: number | null;
  leadSource: LeadSource;
  status: LeadStatus;
  priority: Priority;
  expectedCloseDate: string | null;
  notes: string | null;
  lostReason: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  // Populated
  customerName?: string;
  employeeName?: string;
  carDetails?: string;
}

export interface TestDrive {
  id: number;
  dealerId: number;
  customerId: number;
  carId: number;
  employeeId: number | null;
  scheduledDate: string;
  scheduledTime: string;
  status: TestDriveStatus;
  feedback: string | null;
  rating: number | null;
  notes: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  // Populated
  customerName?: string;
  employeeName?: string;
  carDetails?: string;
}

export interface Booking {
  id: number;
  dealerId: number;
  customerId: number;
  carId: number;
  employeeId: number | null;
  leadId: number | null;
  bookingNumber: string;
  bookingDate: string;
  bookingAmount: number;
  totalAmount: number;
  discountAmount: number;
  taxAmount: number;
  finalAmount: number;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  deliveryDate: string | null;
  paymentMode: PaymentMode | null;
  transactionId: string | null;
  notes: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  // Populated
  customerName?: string;
  employeeName?: string;
  carDetails?: string;
}

// ============================================
// API RESPONSES
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
  dealer?: Dealer;
  employee?: Employee;
}

export interface DashboardStats {
  // Admin stats
  totalDealers?: number;
  activeDealers?: number;
  totalRevenue?: number;
  totalEmployees?: number;
  totalCustomers?: number;
  totalCars?: number;
  totalInventory?: number;  // Dealer inventory count
  availableCars?: number;
  monthlySales?: number;
  revenueThisMonth?: number;
  pendingBookings?: number;
  activeLeads?: number;
  // Dealer stats
  totalBookings?: number;
  monthlyRevenue?: number;
  newLeads?: number;
  qualifiedLeads?: number;
  wonLeads?: number;
  partialPayment?: number;
  paidBookings?: number;
  readyForDelivery?: number;
  // Employee stats
  myCustomers?: number;
  myActiveLeads?: number;
  myTestDrives?: number;
  myBookings?: number;
  followupsToday?: number;
  myRevenue?: number;
  completedTestDrives?: number;
  conversionRate?: number;
}

// ============================================
// REQUEST TYPES
// ============================================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterDealerRequest {
  email: string;
  password: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstNumber?: string;
}

export interface CreateEmployeeRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  designation: string;
  dateOfJoining?: string;
  salary?: number;
  dealerId?: number; // For admin to specify dealer
}

export interface UpdateEmployeeRequest {
  firstName: string;
  lastName: string;
  phone: string;
  designation: string;
  dateOfJoining?: string;
  salary?: number;
  isActive?: boolean;
}

export interface CreateCustomerRequest {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  alternatePhone?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  dateOfBirth?: string;
  occupation?: string;
  annualIncome?: number;
}

export interface CreateMasterCarRequest {
  make: string;
  model: string;
  variant: string;
  year: number;
  fuelType: FuelType;
  transmission: Transmission;
  basePrice: number;
  globalStock?: number;
}

export interface CreateInventoryRequest {
  masterCarId: number;
  vinNumber: string;
  color: string;
  mileage: number;
  price: number;
  conditionType: ConditionType;
  purchaseDate?: string;
  registrationNumber?: string;
  insuranceExpiry?: string;
  description?: string;
}

export interface CreateLeadRequest {
  customerId: number;
  carId: number;
  leadSource: LeadSource;
  priority: Priority;
  expectedCloseDate?: string;
  notes?: string;
}

export interface UpdateLeadRequest {
  status?: LeadStatus;
  priority?: Priority;
  expectedCloseDate?: string;
  notes?: string;
  lostReason?: string;
}

export interface CreateTestDriveRequest {
  customerId: number;
  carId: number;
  scheduledDate: string;
  scheduledTime: string;
}

export interface UpdateTestDriveRequest {
  scheduledDate?: string;
  scheduledTime?: string;
  status?: TestDriveStatus;
  feedback?: string;
  rating?: number;
}

export interface CreateBookingRequest {
  customerId: number;
  carId: number;
  leadId?: number;
  bookingDate: string;
  bookingAmount: number;
  totalAmount: number;
  discountAmount?: number;
  taxAmount?: number;
  paymentMode?: PaymentMode;
  notes?: string;
}

export interface UpdateBookingRequest {
  paymentStatus?: PaymentStatus;
  deliveryStatus?: DeliveryStatus;
  deliveryDate?: string;
  transactionId?: string;
  notes?: string;
}

export interface CreateInventoryRequestRequest {
  masterCarId: number;
  quantity: number;
  notes?: string;
}

// ============================================
// FILTER TYPES
// ============================================

export interface PaginationParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  active?: boolean;
}

export interface SearchParams {
  query?: string;
  status?: string;
  city?: string;
  make?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
}
