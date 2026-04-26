import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { dealerFormSchema, DealerFormData } from '@/validation/schemas';

interface DealerFormProps {
  onSubmit: (data: DealerFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: Partial<DealerFormData>;
}

const DealerForm: React.FC<DealerFormProps> = ({ onSubmit, onCancel, isLoading, initialData }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DealerFormData>({
    resolver: zodResolver(dealerFormSchema),
    defaultValues: initialData,
  });

  const isFormDisabled = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Business Name"
          required
          {...register('businessName')}
          error={errors.businessName?.message}
          placeholder="ABC Motors Pvt Ltd"
          disabled={isFormDisabled}
        />
        <Input
          label="Contact Person"
          required
          {...register('contactPerson')}
          error={errors.contactPerson?.message}
          placeholder="John Doe"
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
          placeholder="dealername@dms.in"
          helperText="Format: dealername@dms.in"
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

      <Input
        label="Address"
        required
        {...register('address')}
        error={errors.address?.message}
        placeholder="123 Main Street, Area Name"
        disabled={isFormDisabled}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="City"
          required
          {...register('city')}
          error={errors.city?.message}
          placeholder="Mumbai"
          disabled={isFormDisabled}
        />
        <Input
          label="State"
          required
          {...register('state')}
          error={errors.state?.message}
          placeholder="Maharashtra"
          disabled={isFormDisabled}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        <Input
          label="GST Number"
          {...register('gstNumber')}
          error={errors.gstNumber?.message}
          placeholder="22AAAAA0000A1Z5"
          helperText="15 characters (optional)"
          maxLength={15}
          disabled={isFormDisabled}
        />
      </div>

      {!initialData && (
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
          {initialData ? 'Update Dealer' : 'Add Dealer'}
        </Button>
      </div>
    </form>
  );
};

export default DealerForm;
