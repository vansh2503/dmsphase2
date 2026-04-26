import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { customerFormSchema, CustomerFormData } from '@/validation/schemas';

interface CustomerFormProps {
  onSubmit: (data: CustomerFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: Partial<CustomerFormData>;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ 
  onSubmit, 
  onCancel, 
  isLoading, 
  initialData 
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: initialData,
  });

  const isFormDisabled = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="First Name"
          required
          {...register('firstName')}
          error={errors.firstName?.message}
          placeholder="John"
          helperText="Alphabets only"
          disabled={isFormDisabled}
        />
        <Input
          label="Last Name"
          required
          {...register('lastName')}
          error={errors.lastName?.message}
          placeholder="Doe"
          helperText="Alphabets only"
          disabled={isFormDisabled}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Email"
          type="email"
          {...register('email')}
          error={errors.email?.message}
          placeholder="john.doe@example.com"
          helperText="Optional"
          disabled={isFormDisabled}
        />
        <Input
          label="Phone"
          type="tel"
          required
          {...register('phone')}
          error={errors.phone?.message}
          placeholder="9876543210"
          helperText="10 digits, numbers only"
          maxLength={10}
          disabled={isFormDisabled}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Alternate Phone"
          type="tel"
          {...register('alternatePhone')}
          error={errors.alternatePhone?.message}
          placeholder="9876543211"
          helperText="10 digits (optional)"
          maxLength={10}
          disabled={isFormDisabled}
        />
        <Input
          label="Date of Birth"
          type="date"
          {...register('dateOfBirth')}
          error={errors.dateOfBirth?.message}
          max={new Date().toISOString().split('T')[0]}
          disabled={isFormDisabled}
        />
      </div>

      <Input
        label="Address"
        required
        {...register('address')}
        error={errors.address?.message}
        placeholder="123 Main Street, Area Name"
        disabled={isFormDisabled}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          label="City"
          required
          {...register('city')}
          error={errors.city?.message}
          placeholder="Mumbai"
          helperText="Alphabets only"
          disabled={isFormDisabled}
        />
        <Input
          label="State"
          required
          {...register('state')}
          error={errors.state?.message}
          placeholder="Maharashtra"
          helperText="Alphabets only"
          disabled={isFormDisabled}
        />
        <Input
          label="Pincode"
          required
          {...register('pincode')}
          error={errors.pincode?.message}
          placeholder="400001"
          helperText="6 digits"
          maxLength={6}
          disabled={isFormDisabled}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Occupation"
          {...register('occupation')}
          error={errors.occupation?.message}
          placeholder="Software Engineer"
          helperText="Optional"
          disabled={isFormDisabled}
        />
        <Input
          label="Annual Income"
          type="number"
          {...register('annualIncome', { valueAsNumber: true })}
          error={errors.annualIncome?.message}
          placeholder="1000000"
          helperText="Optional"
          min={0}
          disabled={isFormDisabled}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isFormDisabled}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isFormDisabled}>
          {initialData ? 'Update Customer' : 'Add Customer'}
        </Button>
      </div>
    </form>
  );
};

export default CustomerForm;
