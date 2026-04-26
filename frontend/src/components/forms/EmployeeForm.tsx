import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { employeeFormSchema, EmployeeFormData } from '@/validation/schemas';

interface EmployeeFormProps {
  onSubmit: (data: EmployeeFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: Partial<EmployeeFormData>;
  isEdit?: boolean;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ 
  onSubmit, 
  onCancel, 
  isLoading, 
  initialData,
  isEdit = false 
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeFormSchema),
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
          required
          {...register('email')}
          error={errors.email?.message}
          placeholder="firstname.lastname@dms.in"
          helperText="Format: firstname.lastname@dms.in"
          disabled={isEdit || isFormDisabled}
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
          label="Designation"
          required
          {...register('designation')}
          error={errors.designation?.message}
          placeholder="Sales Executive"
          disabled={isFormDisabled}
        />
        <Input
          label="Date of Joining"
          type="date"
          {...register('dateOfJoining')}
          error={errors.dateOfJoining?.message}
          disabled={isFormDisabled}
        />
      </div>

      <Input
        label="Salary"
        type="number"
        {...register('salary', { valueAsNumber: true })}
        error={errors.salary?.message}
        placeholder="50000"
        helperText="Monthly salary (optional)"
        min={0}
        disabled={isFormDisabled}
      />

      {!isEdit && (
        <Input
          label="Initial Password"
          type="password"
          required
          {...register('password')}
          error={errors.password?.message}
          placeholder="password123"
          helperText="Min 8 characters"
          disabled={isFormDisabled}
        />
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isFormDisabled}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isFormDisabled}>
          {isEdit ? 'Update Employee' : 'Add Employee'}
        </Button>
      </div>
    </form>
  );
};

export default EmployeeForm;
