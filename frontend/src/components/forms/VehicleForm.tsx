import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Button from '@/components/common/Button';

const vehicleSchema = z.object({
  masterCarId: z.number().min(1, 'Please select a vehicle model'),
  vinNumber: z.string().min(17, 'VIN must be 17 characters'),
  color: z.string().min(2, 'Color is required'),
  mileage: z.number().min(0, 'Mileage must be positive'),
  price: z.number().min(0, 'Price must be positive'),
  conditionType: z.enum(['NEW', 'USED']),
  purchaseDate: z.string().optional(),
  registrationNumber: z.string().optional(),
  insuranceExpiry: z.string().optional(),
  description: z.string().optional(),
});

type VehicleFormData = z.infer<typeof vehicleSchema>;

interface VehicleFormProps {
  onSubmit: (data: VehicleFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: Partial<VehicleFormData>;
  masterCars?: Array<{ id: number; make: string; model: string; variant: string }>;
}

const VehicleForm: React.FC<VehicleFormProps> = ({ 
  onSubmit, 
  onCancel, 
  isLoading, 
  initialData,
  masterCars = []
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: initialData,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Vehicle Model"
        required
        {...register('masterCarId', { valueAsNumber: true })}
        error={errors.masterCarId?.message}
        options={[
          { value: '', label: 'Select a vehicle model' },
          ...masterCars.map(car => ({
            value: car.id,
            label: `${car.make} ${car.model} ${car.variant}`
          }))
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="VIN Number"
          required
          {...register('vinNumber')}
          error={errors.vinNumber?.message}
          placeholder="1HGBH41JXMN109186"
          maxLength={17}
        />
        <Input
          label="Color"
          required
          {...register('color')}
          error={errors.color?.message}
          placeholder="White"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Mileage (km)"
          type="number"
          required
          {...register('mileage', { valueAsNumber: true })}
          error={errors.mileage?.message}
          placeholder="15000"
        />
        <Input
          label="Price"
          type="number"
          required
          {...register('price', { valueAsNumber: true })}
          error={errors.price?.message}
          placeholder="1500000"
        />
      </div>

      <Select
        label="Condition"
        required
        {...register('conditionType')}
        error={errors.conditionType?.message}
        options={[
          { value: '', label: 'Select condition' },
          { value: 'NEW', label: 'New' },
          { value: 'USED', label: 'Used' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Purchase Date"
          type="date"
          {...register('purchaseDate')}
          error={errors.purchaseDate?.message}
        />
        <Input
          label="Registration Number"
          {...register('registrationNumber')}
          error={errors.registrationNumber?.message}
          placeholder="MH01AB1234"
        />
      </div>

      <Input
        label="Insurance Expiry"
        type="date"
        {...register('insuranceExpiry')}
        error={errors.insuranceExpiry?.message}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Additional details about the vehicle..."
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {initialData ? 'Update Vehicle' : 'Add Vehicle'}
        </Button>
      </div>
    </form>
  );
};

export default VehicleForm;
