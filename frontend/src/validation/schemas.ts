import { z } from 'zod';

/**
 * CENTRALIZED VALIDATION SCHEMAS
 * Reusable validation rules for consistent validation across the application
 * Aligned with backend DTO validations
 */

// ============================================
// PRIMITIVE FIELD VALIDATORS
// ============================================

/**
 * Name validation (First Name, Last Name, Contact Person, etc.)
 * - Only alphabets and spaces
 * - Min 2 characters, Max 100 characters
 * - No numbers or special characters
 * - Trimmed whitespace
 */
export const nameSchema = z
  .string()
  .min(1, 'This field is required')
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(2, 'Must be at least 2 characters')
      .max(100, 'Must not exceed 100 characters')
      .regex(/^[a-zA-Z\s]+$/, 'Only alphabets and spaces allowed')
  );

/**
 * Business/Company name validation
 * - Allows alphabets, numbers, spaces, and common business characters (., &, -)
 * - Min 2 characters, Max 255 characters
 */
export const businessNameSchema = z
  .string()
  .min(1, 'Business name is required')
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(2, 'Must be at least 2 characters')
      .max(255, 'Must not exceed 255 characters')
      .regex(/^[a-zA-Z0-9\s.&-]+$/, 'Only alphabets, numbers, spaces, and . & - allowed')
  );

/**
 * Email validation
 * - Valid email format
 * - Lowercase normalized
 * - Trimmed whitespace
 * - Max 255 characters
 */
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .transform((val) => val.trim().toLowerCase())
  .pipe(
    z
      .string()
      .email('Invalid email format')
      .max(255, 'Email must not exceed 255 characters')
  );

/**
 * Email validation for @dms.in domain (Dealers & Employees)
 * - Must end with @dms.in
 * - All email validations apply
 */
export const dmsEmailSchema = emailSchema.refine(
  (email) => email.endsWith('@dms.in'),
  { message: 'Email must end with @dms.in' }
);

/**
 * Phone number validation (Indian format)
 * - Exactly 10 digits
 * - Only numbers, no alphabets or special characters
 * - No spaces or dashes
 */
export const phoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .transform((val) => val.trim().replace(/\s/g, ''))
  .pipe(
    z
      .string()
      .length(10, 'Phone number must be exactly 10 digits')
      .regex(/^[0-9]{10}$/, 'Only numbers allowed, no alphabets or special characters')
  );

/**
 * Optional phone number validation
 * - Same as phoneSchema but optional
 */
export const optionalPhoneSchema = z
  .string()
  .optional()
  .transform((val) => (val ? val.trim().replace(/\s/g, '') : val))
  .pipe(
    z
      .string()
      .length(10, 'Phone number must be exactly 10 digits')
      .regex(/^[0-9]{10}$/, 'Only numbers allowed')
      .optional()
      .or(z.literal(''))
  );

/**
 * Password validation
 * - Min 8 characters
 * - Must contain: uppercase, lowercase, and number
 */
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

/**
 * Simple password for initial setup (less strict)
 * - Min 8 characters only
 */
export const simplePasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters');

/**
 * Pincode validation (Indian format)
 * - Exactly 6 digits
 * - Only numbers
 */
export const pincodeSchema = z
  .string()
  .min(1, 'Pincode is required')
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .length(6, 'Pincode must be exactly 6 digits')
      .regex(/^[0-9]{6}$/, 'Only numbers allowed')
  );

/**
 * City/State validation
 * - Only alphabets and spaces
 * - Min 2 characters, Max 100 characters
 */
export const cityStateSchema = z
  .string()
  .min(1, 'This field is required')
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(2, 'Must be at least 2 characters')
      .max(100, 'Must not exceed 100 characters')
      .regex(/^[a-zA-Z\s]+$/, 'Only alphabets and spaces allowed')
  );

/**
 * Address validation
 * - Allows alphabets, numbers, spaces, and common address characters (,.-/)
 * - Min 5 characters, Max 500 characters
 */
export const addressSchema = z
  .string()
  .min(1, 'Address is required')
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(5, 'Address must be at least 5 characters')
      .max(500, 'Address must not exceed 500 characters')
  );

/**
 * Positive number validation (Amount, Salary, Price, etc.)
 * - Must be greater than 0
 * - No negative values
 */
export const positiveNumberSchema = z
  .number({
    required_error: 'This field is required',
    invalid_type_error: 'Must be a valid number',
  })
  .positive('Must be greater than 0')
  .max(999999999, 'Value is too large');

/**
 * Non-negative number validation (Quantity, Stock, etc.)
 * - Must be 0 or greater
 */
export const nonNegativeNumberSchema = z
  .number({
    required_error: 'This field is required',
    invalid_type_error: 'Must be a valid number',
  })
  .min(0, 'Cannot be negative')
  .max(999999, 'Value is too large');

/**
 * Optional positive number
 */
export const optionalPositiveNumberSchema = z
  .number()
  .positive('Must be greater than 0')
  .max(999999999, 'Value is too large')
  .optional();

/**
 * Date validation (ISO format)
 * - Valid date string
 */
export const dateSchema = z.string().min(1, 'Date is required');

/**
 * Optional date validation
 */
export const optionalDateSchema = z.string().optional().or(z.literal(''));

/**
 * GST Number validation (Indian format)
 * - 15 characters
 * - Format: 22AAAAA0000A1Z5
 */
export const gstNumberSchema = z
  .string()
  .optional()
  .transform((val) => (val ? val.trim().toUpperCase() : val))
  .pipe(
    z
      .string()
      .length(15, 'GST number must be exactly 15 characters')
      .regex(
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        'Invalid GST number format'
      )
      .optional()
      .or(z.literal(''))
  );

/**
 * VIN Number validation (Vehicle Identification Number)
 * - Exactly 17 characters
 * - Alphanumeric
 */
export const vinNumberSchema = z
  .string()
  .min(1, 'VIN number is required')
  .transform((val) => val.trim().toUpperCase())
  .pipe(
    z
      .string()
      .length(17, 'VIN number must be exactly 17 characters')
      .regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'Invalid VIN number format')
  );

// ============================================
// COMPOSITE FORM SCHEMAS
// ============================================

/**
 * Dealer Registration/Update Schema
 */
export const dealerFormSchema = z.object({
  businessName: businessNameSchema,
  contactPerson: nameSchema,
  email: dmsEmailSchema,
  phone: phoneSchema,
  address: addressSchema,
  city: cityStateSchema,
  state: cityStateSchema,
  pincode: pincodeSchema,
  gstNumber: gstNumberSchema,
  password: simplePasswordSchema.optional(),
});

export type DealerFormData = z.infer<typeof dealerFormSchema>;

/**
 * Employee Registration/Update Schema
 */
export const employeeFormSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: dmsEmailSchema,
  phone: phoneSchema,
  designation: z.string().min(2, 'Designation is required').max(100),
  dateOfJoining: optionalDateSchema,
  salary: optionalPositiveNumberSchema,
  password: simplePasswordSchema.optional(),
});

export type EmployeeFormData = z.infer<typeof employeeFormSchema>;

/**
 * Customer Registration/Update Schema
 */
export const customerFormSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema.optional().or(z.literal('')),
  phone: phoneSchema,
  alternatePhone: optionalPhoneSchema,
  address: addressSchema,
  city: cityStateSchema,
  state: cityStateSchema,
  pincode: pincodeSchema,
  dateOfBirth: optionalDateSchema,
  occupation: z.string().max(100).optional().or(z.literal('')),
  annualIncome: optionalPositiveNumberSchema,
});

export type CustomerFormData = z.infer<typeof customerFormSchema>;

/**
 * Login Schema
 */
export const loginFormSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginFormSchema>;

/**
 * Vehicle/Car Schema
 */
export const vehicleFormSchema = z.object({
  vinNumber: vinNumberSchema,
  make: z.string().min(2, 'Make is required').max(100),
  model: z.string().min(2, 'Model is required').max(100),
  variant: z.string().max(100).optional().or(z.literal('')),
  year: z
    .number()
    .min(1900, 'Year must be after 1900')
    .max(new Date().getFullYear() + 1, 'Invalid year'),
  color: z.string().min(2, 'Color is required').max(50),
  mileage: nonNegativeNumberSchema.optional(),
  price: positiveNumberSchema,
});

export type VehicleFormData = z.infer<typeof vehicleFormSchema>;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Validate phone number format
 */
export const isValidPhone = (phone: string): boolean => {
  return /^[0-9]{10}$/.test(phone.trim());
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

/**
 * Validate pincode format
 */
export const isValidPincode = (pincode: string): boolean => {
  return /^[0-9]{6}$/.test(pincode.trim());
};

/**
 * Format phone number for display (XXX-XXX-XXXX)
 */
export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};
