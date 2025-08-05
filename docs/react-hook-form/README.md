# React Hook Form + Zod Integration Guide

## Overview
React Hook Form is a performant, flexible forms library with easy validation. When combined with Zod, it provides type-safe form validation with excellent developer experience.

## Installation
```bash
npm install react-hook-form @hookform/resolvers zod
```

## Basic Setup

### 1. Simple Form with Zod Validation
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Define schema
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await loginUser(data);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          {...register('email')}
          className={errors.email ? 'error' : ''}
        />
        {errors.email && (
          <span className="error-message">{errors.email.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          {...register('password')}
          className={errors.password ? 'error' : ''}
        />
        {errors.password && (
          <span className="error-message">{errors.password.message}</span>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

### 2. Complex Form with Nested Objects
```typescript
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Complex schema with nested objects and arrays
const tripSchema = z.object({
  basic: z.object({
    origin: z.string().min(1, 'Origin is required'),
    destination: z.string().min(1, 'Destination is required'),
    departureDate: z.date(),
    arrivalDate: z.date()
  }).refine(
    (data) => data.arrivalDate > data.departureDate,
    {
      message: 'Arrival date must be after departure date',
      path: ['arrivalDate']
    }
  ),
  cargo: z.object({
    type: z.enum(['electronics', 'food', 'furniture', 'other']),
    weight: z.number().positive('Weight must be positive'),
    description: z.string().optional()
  }),
  stops: z.array(z.object({
    location: z.string().min(1, 'Location is required'),
    duration: z.number().positive('Duration must be positive')
  })).optional(),
  customer: z.object({
    name: z.string().min(2, 'Customer name is required'),
    email: z.string().email('Invalid email'),
    phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number')
  })
});

type TripFormData = z.infer<typeof tripSchema>;

const TripForm = () => {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<TripFormData>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      stops: []
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'stops'
  });

  const onSubmit = async (data: TripFormData) => {
    console.log('Form data:', data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <section>
        <h3>Basic Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label>Origin</label>
            <input {...register('basic.origin')} />
            {errors.basic?.origin && (
              <span className="error">{errors.basic.origin.message}</span>
            )}
          </div>
          
          <div>
            <label>Destination</label>
            <input {...register('basic.destination')} />
            {errors.basic?.destination && (
              <span className="error">{errors.basic.destination.message}</span>
            )}
          </div>
        </div>
      </section>

      {/* Cargo Information */}
      <section>
        <h3>Cargo Information</h3>
        <div>
          <label>Cargo Type</label>
          <select {...register('cargo.type')}>
            <option value="">Select type</option>
            <option value="electronics">Electronics</option>
            <option value="food">Food</option>
            <option value="furniture">Furniture</option>
            <option value="other">Other</option>
          </select>
          {errors.cargo?.type && (
            <span className="error">{errors.cargo.type.message}</span>
          )}
        </div>

        <div>
          <label>Weight (kg)</label>
          <input
            type="number"
            step="0.1"
            {...register('cargo.weight', { valueAsNumber: true })}
          />
          {errors.cargo?.weight && (
            <span className="error">{errors.cargo.weight.message}</span>
          )}
        </div>
      </section>

      {/* Dynamic Stops */}
      <section>
        <div className="flex justify-between items-center">
          <h3>Stops</h3>
          <button
            type="button"
            onClick={() => append({ location: '', duration: 0 })}
          >
            Add Stop
          </button>
        </div>
        
        {fields.map((field, index) => (
          <div key={field.id} className="flex gap-4 items-end">
            <div>
              <label>Location</label>
              <input {...register(`stops.${index}.location`)} />
              {errors.stops?.[index]?.location && (
                <span className="error">
                  {errors.stops[index]?.location?.message}
                </span>
              )}
            </div>
            
            <div>
              <label>Duration (hours)</label>
              <input
                type="number"
                step="0.5"
                {...register(`stops.${index}.duration`, { valueAsNumber: true })}
              />
              {errors.stops?.[index]?.duration && (
                <span className="error">
                  {errors.stops[index]?.duration?.message}
                </span>
              )}
            </div>
            
            <button
              type="button"
              onClick={() => remove(index)}
              className="text-red-500"
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      {/* Customer Information */}
      <section>
        <h3>Customer Information</h3>
        <div>
          <label>Customer Name</label>
          <input {...register('customer.name')} />
          {errors.customer?.name && (
            <span className="error">{errors.customer.name.message}</span>
          )}
        </div>

        <div>
          <label>Email</label>
          <input type="email" {...register('customer.email')} />
          {errors.customer?.email && (
            <span className="error">{errors.customer.email.message}</span>
          )}
        </div>

        <div>
          <label>Phone</label>
          <input {...register('customer.phone')} />
          {errors.customer?.phone && (
            <span className="error">{errors.customer.phone.message}</span>
          )}
        </div>
      </section>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating Trip...' : 'Create Trip'}
      </button>
    </form>
  );
};
```

## Integration with PrimeReact

### 1. PrimeReact Form Components
```typescript
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';

const PrimeReactForm = () => {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<TripFormData>({
    resolver: zodResolver(tripSchema)
  });

  const cargoTypes = [
    { label: 'Electronics', value: 'electronics' },
    { label: 'Food', value: 'food' },
    { label: 'Furniture', value: 'furniture' },
    { label: 'Other', value: 'other' }
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-fluid">
      {/* Text Input */}
      <div className="field">
        <label htmlFor="origin">Origin</label>
        <Controller
          name="basic.origin"
          control={control}
          render={({ field, fieldState }) => (
            <InputText
              id="origin"
              {...field}
              className={fieldState.error ? 'p-invalid' : ''}
            />
          )}
        />
        {errors.basic?.origin && (
          <small className="p-error">{errors.basic.origin.message}</small>
        )}
      </div>

      {/* Dropdown */}
      <div className="field">
        <label htmlFor="cargoType">Cargo Type</label>
        <Controller
          name="cargo.type"
          control={control}
          render={({ field, fieldState }) => (
            <Dropdown
              id="cargoType"
              value={field.value}
              options={cargoTypes}
              onChange={(e) => field.onChange(e.value)}
              placeholder="Select cargo type"
              className={fieldState.error ? 'p-invalid' : ''}
            />
          )}
        />
        {errors.cargo?.type && (
          <small className="p-error">{errors.cargo.type.message}</small>
        )}
      </div>

      {/* Calendar */}
      <div className="field">
        <label htmlFor="departureDate">Departure Date</label>
        <Controller
          name="basic.departureDate"
          control={control}
          render={({ field, fieldState }) => (
            <Calendar
              id="departureDate"
              value={field.value}
              onChange={(e) => field.onChange(e.value)}
              showTime
              hourFormat="24"
              className={fieldState.error ? 'p-invalid' : ''}
            />
          )}
        />
        {errors.basic?.departureDate && (
          <small className="p-error">{errors.basic.departureDate.message}</small>
        )}
      </div>

      {/* Number Input */}
      <div className="field">
        <label htmlFor="weight">Weight (kg)</label>
        <Controller
          name="cargo.weight"
          control={control}
          render={({ field, fieldState }) => (
            <InputNumber
              id="weight"
              value={field.value}
              onValueChange={(e) => field.onChange(e.value)}
              mode="decimal"
              minFractionDigits={1}
              maxFractionDigits={2}
              className={fieldState.error ? 'p-invalid' : ''}
            />
          )}
        />
        {errors.cargo?.weight && (
          <small className="p-error">{errors.cargo.weight.message}</small>
        )}
      </div>

      <Button
        type="submit"
        label={isSubmitting ? 'Creating...' : 'Create Trip'}
        loading={isSubmitting}
        disabled={isSubmitting}
      />
    </form>
  );
};
```

### 2. Reusable Form Field Component
```typescript
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';

interface FormFieldProps<T extends FieldValues> {
  name: FieldPath<T>;
  control: Control<T>;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'dropdown';
  options?: Array<{ label: string; value: any }>;
  placeholder?: string;
  required?: boolean;
}

export const FormField = <T extends FieldValues>({
  name,
  control,
  label,
  type = 'text',
  options,
  placeholder,
  required
}: FormFieldProps<T>) => {
  const renderInput = (field: any, fieldState: any) => {
    const commonProps = {
      ...field,
      className: fieldState.error ? 'p-invalid' : '',
      placeholder
    };

    switch (type) {
      case 'dropdown':
        return (
          <Dropdown
            {...commonProps}
            value={field.value}
            options={options}
            onChange={(e) => field.onChange(e.value)}
          />
        );
      
      case 'date':
        return (
          <Calendar
            {...commonProps}
            value={field.value}
            onChange={(e) => field.onChange(e.value)}
            showTime
            hourFormat="24"
          />
        );
      
      case 'number':
        return (
          <InputNumber
            {...commonProps}
            value={field.value}
            onValueChange={(e) => field.onChange(e.value)}
          />
        );
      
      default:
        return (
          <InputText
            {...commonProps}
            type={type}
          />
        );
    }
  };

  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => renderInput(field, fieldState)}
      />
      {fieldState.error && (
        <small className="p-error">{fieldState.error.message}</small>
      )}
    </div>
  );
};

// Usage
const MyForm = () => {
  const { control, handleSubmit } = useForm<TripFormData>({
    resolver: zodResolver(tripSchema)
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FormField
        name="basic.origin"
        control={control}
        label="Origin"
        placeholder="Enter origin city"
        required
      />
      
      <FormField
        name="cargo.type"
        control={control}
        label="Cargo Type"
        type="dropdown"
        options={cargoTypes}
        required
      />
      
      <FormField
        name="basic.departureDate"
        control={control}
        label="Departure Date"
        type="date"
        required
      />
    </form>
  );
};
```

## Advanced Patterns

### 1. Custom Hooks for Form Logic
```typescript
// hooks/useTripForm.ts
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTripStore } from '../store/tripStore';
import { tripSchema, type TripFormData } from '../schemas/trip';

export const useTripForm = (initialData?: Partial<TripFormData>) => {
  const { createTrip, updateTrip } = useTripStore();
  
  const form = useForm<TripFormData>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      basic: {
        origin: '',
        destination: '',
        departureDate: new Date(),
        arrivalDate: new Date()
      },
      cargo: {
        type: 'other',
        weight: 0
      },
      customer: {
        name: '',
        email: '',
        phone: ''
      },
      ...initialData
    }
  });

  const onSubmit = async (data: TripFormData) => {
    try {
      if (initialData?.id) {
        await updateTrip(initialData.id, data);
      } else {
        await createTrip(data);
      }
      form.reset();
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  };

  return {
    ...form,
    onSubmit: form.handleSubmit(onSubmit)
  };
};

// Usage in component
const TripForm = ({ initialData }: { initialData?: Partial<TripFormData> }) => {
  const { control, onSubmit, formState: { isSubmitting } } = useTripForm(initialData);

  return (
    <form onSubmit={onSubmit}>
      {/* Form fields */}
    </form>
  );
};
```

### 2. Form Wizard with Steps
```typescript
import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const TripWizard = () => {
  const [currentStep, setCurrentStep] = useState(0);
  
  const methods = useForm<TripFormData>({
    resolver: zodResolver(tripSchema),
    mode: 'onChange'
  });

  const { trigger, getValues } = methods;

  const steps = [
    {
      title: 'Basic Information',
      fields: ['basic.origin', 'basic.destination', 'basic.departureDate', 'basic.arrivalDate']
    },
    {
      title: 'Cargo Details',
      fields: ['cargo.type', 'cargo.weight', 'cargo.description']
    },
    {
      title: 'Customer Information',
      fields: ['customer.name', 'customer.email', 'customer.phone']
    }
  ];

  const nextStep = async () => {
    const fieldsToValidate = steps[currentStep].fields as any[];
    const isStepValid = await trigger(fieldsToValidate);
    
    if (isStepValid) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const onSubmit = async (data: TripFormData) => {
    console.log('Final form data:', data);
  };

  return (
    <FormProvider {...methods}>
      <div className="wizard">
        {/* Step indicator */}
        <div className="steps">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`step ${index === currentStep ? 'active' : ''} ${
                index < currentStep ? 'completed' : ''
              }`}
            >
              {step.title}
            </div>
          ))}
        </div>

        {/* Step content */}
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          {currentStep === 0 && <BasicInformationStep />}
          {currentStep === 1 && <CargoDetailsStep />}
          {currentStep === 2 && <CustomerInformationStep />}

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 0}
            >
              Previous
            </button>
            
            {currentStep < steps.length - 1 ? (
              <button type="button" onClick={nextStep}>
                Next
              </button>
            ) : (
              <button type="submit">
                Create Trip
              </button>
            )}
          </div>
        </form>
      </div>
    </FormProvider>
  );
};

// Step components
const BasicInformationStep = () => {
  const { control } = useFormContext<TripFormData>();
  
  return (
    <div>
      <FormField name="basic.origin" control={control} label="Origin" required />
      <FormField name="basic.destination" control={control} label="Destination" required />
      {/* Other fields */}
    </div>
  );
};
```

### 3. Dynamic Form Generation
```typescript
interface FormConfig {
  fields: Array<{
    name: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'dropdown' | 'checkbox';
    required?: boolean;
    options?: Array<{ label: string; value: any }>;
    validation?: z.ZodSchema<any>;
  }>;
}

const DynamicForm = ({ config, schema }: { config: FormConfig; schema: z.ZodSchema<any> }) => {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema)
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {config.fields.map((fieldConfig) => (
        <FormField
          key={fieldConfig.name}
          name={fieldConfig.name}
          control={control}
          label={fieldConfig.label}
          type={fieldConfig.type}
          options={fieldConfig.options}
          required={fieldConfig.required}
        />
      ))}
      <button type="submit">Submit</button>
    </form>
  );
};
```

## Best Practices

### 1. Performance Optimization
```typescript
// Use mode: 'onChange' for real-time validation
const form = useForm({
  mode: 'onChange', // or 'onBlur', 'onSubmit'
  resolver: zodResolver(schema)
});

// Debounce validation for expensive operations
import { useDebouncedCallback } from 'use-debounce';

const debouncedValidation = useDebouncedCallback(
  (value) => trigger('fieldName'),
  300
);
```

### 2. Error Handling
```typescript
// Global error handling
const onSubmit = async (data: FormData) => {
  try {
    await submitData(data);
  } catch (error) {
    if (error.response?.status === 422) {
      // Handle validation errors from server
      const serverErrors = error.response.data.errors;
      Object.keys(serverErrors).forEach(field => {
        setError(field as any, {
          type: 'server',
          message: serverErrors[field][0]
        });
      });
    }
  }
};
```

### 3. Testing
```typescript
// Testing forms with React Testing Library
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('should validate form and show errors', async () => {
  render(<TripForm />);
  
  const submitButton = screen.getByRole('button', { name: /create trip/i });
  fireEvent.click(submitButton);

  await waitFor(() => {
    expect(screen.getByText('Origin is required')).toBeInTheDocument();
  });
});

test('should submit form with valid data', async () => {
  const mockSubmit = jest.fn();
  render(<TripForm onSubmit={mockSubmit} />);
  
  await userEvent.type(screen.getByLabelText(/origin/i), 'New York');
  await userEvent.type(screen.getByLabelText(/destination/i), 'Boston');
  
  fireEvent.click(screen.getByRole('button', { name: /create trip/i }));
  
  await waitFor(() => {
    expect(mockSubmit).toHaveBeenCalledWith({
      basic: {
        origin: 'New York',
        destination: 'Boston',
        // ...
      }
    });
  });
});
```

This integration provides type-safe, performant forms with excellent validation and user experience.