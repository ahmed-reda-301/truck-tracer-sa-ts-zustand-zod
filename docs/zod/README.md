# Zod Documentation & Usage Guide

## Overview
Zod is a TypeScript-first schema validation library. It provides runtime type checking and validation for your data structures.

## Installation
```bash
npm install zod
```

## Basic Usage

### 1. Primitive Types
```typescript
import { z } from 'zod';

// String validation
const nameSchema = z.string();
const name = nameSchema.parse("John"); // ✅ "John"
const invalidName = nameSchema.parse(123); // ❌ throws ZodError

// Number validation
const ageSchema = z.number();
const age = ageSchema.parse(25); // ✅ 25

// Boolean validation
const isActiveSchema = z.boolean();
const isActive = isActiveSchema.parse(true); // ✅ true
```

### 2. String Validations
```typescript
// Basic string with constraints
const emailSchema = z.string()
  .email("Invalid email format")
  .min(5, "Email must be at least 5 characters")
  .max(100, "Email must not exceed 100 characters");

// Phone number with regex
const phoneSchema = z.string()
  .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format");

// URL validation
const urlSchema = z.string().url("Must be a valid URL");

// Custom string validation
const plateNumberSchema = z.string()
  .regex(/^[A-Z]{2,3}\d{3,4}$/, "Invalid plate number format")
  .transform(val => val.toUpperCase());
```

### 3. Number Validations
```typescript
// Number with constraints
const priceSchema = z.number()
  .positive("Price must be positive")
  .max(1000000, "Price cannot exceed 1,000,000")
  .multipleOf(0.01, "Price must have at most 2 decimal places");

// Integer validation
const quantitySchema = z.number()
  .int("Must be an integer")
  .min(1, "Quantity must be at least 1");

// Coerce string to number
const stringToNumberSchema = z.coerce.number();
const result = stringToNumberSchema.parse("123"); // ✅ 123
```

### 4. Object Schemas
```typescript
// Basic object schema
const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email(),
  age: z.number().int().positive().optional(),
  isActive: z.boolean().default(true)
});

type User = z.infer<typeof userSchema>;
// Type is: { id: string; name: string; email: string; age?: number; isActive: boolean; }

// Nested objects
const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  zipCode: z.string().regex(/^\d{5}$/, "Invalid zip code"),
  country: z.string().default("USA")
});

const userWithAddressSchema = z.object({
  ...userSchema.shape,
  address: addressSchema
});
```

### 5. Array Schemas
```typescript
// Array of strings
const tagsSchema = z.array(z.string())
  .min(1, "At least one tag is required")
  .max(10, "Maximum 10 tags allowed");

// Array of objects
const tripsSchema = z.array(
  z.object({
    id: z.string(),
    origin: z.string(),
    destination: z.string(),
    status: z.enum(['scheduled', 'in-progress', 'completed', 'cancelled'])
  })
);

// Non-empty array
const nonEmptyArraySchema = z.array(z.string()).nonempty("Array cannot be empty");
```

### 6. Enum Schemas
```typescript
// String enum
const statusSchema = z.enum(['scheduled', 'in-progress', 'completed', 'cancelled']);

// Native enum support
enum TripStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

const nativeEnumSchema = z.nativeEnum(TripStatus);
```

### 7. Union and Intersection Types
```typescript
// Union types
const stringOrNumberSchema = z.union([z.string(), z.number()]);

// Discriminated unions
const vehicleSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('truck'),
    capacity: z.number(),
    plateNumber: z.string()
  }),
  z.object({
    type: z.literal('van'),
    maxWeight: z.number(),
    plateNumber: z.string()
  })
]);

// Intersection types
const baseUserSchema = z.object({
  id: z.string(),
  name: z.string()
});

const adminUserSchema = baseUserSchema.and(
  z.object({
    permissions: z.array(z.string()),
    role: z.literal('admin')
  })
);
```

## Advanced Features

### 1. Custom Validations
```typescript
// Custom refinement
const passwordSchema = z.string()
  .min(8, "Password must be at least 8 characters")
  .refine(
    (password) => /[A-Z]/.test(password),
    "Password must contain at least one uppercase letter"
  )
  .refine(
    (password) => /[0-9]/.test(password),
    "Password must contain at least one number"
  );

// Multiple field validation
const tripSchema = z.object({
  departureDate: z.date(),
  arrivalDate: z.date(),
  origin: z.string(),
  destination: z.string()
}).refine(
  (data) => data.arrivalDate > data.departureDate,
  {
    message: "Arrival date must be after departure date",
    path: ["arrivalDate"]
  }
).refine(
  (data) => data.origin !== data.destination,
  {
    message: "Origin and destination must be different",
    path: ["destination"]
  }
);
```

### 2. Transformations
```typescript
// Transform data during parsing
const trimmedStringSchema = z.string().transform(val => val.trim());

// Convert string to date
const dateStringSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format")
  .transform(str => new Date(str));

// Complex transformation
const userInputSchema = z.object({
  name: z.string().transform(val => val.trim().toLowerCase()),
  email: z.string().email().transform(val => val.toLowerCase()),
  tags: z.string().transform(val => val.split(',').map(tag => tag.trim()))
});
```

### 3. Optional and Nullable
```typescript
// Optional fields
const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().optional(), // string | undefined
  phone: z.string().nullable(), // string | null
  address: z.string().nullish() // string | null | undefined
});

// Default values
const configSchema = z.object({
  theme: z.string().default('light'),
  notifications: z.boolean().default(true),
  maxRetries: z.number().default(3)
});
```

### 4. Partial and Pick
```typescript
const fullUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  address: z.string()
});

// Partial schema (all fields optional)
const partialUserSchema = fullUserSchema.partial();

// Pick specific fields
const userSummarySchema = fullUserSchema.pick({
  id: true,
  name: true,
  email: true
});

// Omit specific fields
const userWithoutIdSchema = fullUserSchema.omit({ id: true });
```

## Real-World Examples

### 1. Trip Management Schema
```typescript
// src/schemas/trip.ts
import { z } from 'zod';

export const tripStatusSchema = z.enum([
  'scheduled',
  'in-progress',
  'completed',
  'cancelled',
  'delayed'
]);

export const cargoTypeSchema = z.enum([
  'electronics',
  'food',
  'furniture',
  'clothing',
  'machinery',
  'chemicals',
  'other'
]);

export const tripSchema = z.object({
  id: z.string().uuid(),
  truckId: z.string().uuid(),
  driverId: z.string().uuid(),
  origin: z.string().min(2, "Origin is required"),
  destination: z.string().min(2, "Destination is required"),
  cargoType: cargoTypeSchema,
  cargoWeight: z.number()
    .positive("Weight must be positive")
    .max(50, "Weight cannot exceed 50 tons"),
  scheduledDeparture: z.date(),
  estimatedArrival: z.date(),
  actualDeparture: z.date().optional(),
  actualArrival: z.date().optional(),
  status: tripStatusSchema.default('scheduled'),
  customerName: z.string().min(2, "Customer name is required"),
  customerPhone: z.string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number"),
  price: z.number()
    .positive("Price must be positive")
    .multipleOf(0.01, "Price must have at most 2 decimal places"),
  notes: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date())
}).refine(
  (data) => data.estimatedArrival > data.scheduledDeparture,
  {
    message: "Estimated arrival must be after scheduled departure",
    path: ["estimatedArrival"]
  }
).refine(
  (data) => data.origin !== data.destination,
  {
    message: "Origin and destination must be different",
    path: ["destination"]
  }
);

// Create trip schema (without auto-generated fields)
export const createTripSchema = tripSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  actualDeparture: true,
  actualArrival: true
});

// Update trip schema (all fields optional except id)
export const updateTripSchema = tripSchema.partial().required({ id: true });

// Type inference
export type Trip = z.infer<typeof tripSchema>;
export type CreateTripData = z.infer<typeof createTripSchema>;
export type UpdateTripData = z.infer<typeof updateTripSchema>;
export type TripStatus = z.infer<typeof tripStatusSchema>;
export type CargoType = z.infer<typeof cargoTypeSchema>;
```

### 2. API Response Schemas
```typescript
// src/schemas/api.ts
import { z } from 'zod';

// Generic API response schema
export const apiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    message: z.string().optional(),
    errors: z.array(z.string()).optional(),
    meta: z.object({
      total: z.number(),
      page: z.number(),
      limit: z.number()
    }).optional()
  });

// Pagination schema
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc')
});

// Filter schema
export const tripFilterSchema = z.object({
  status: tripStatusSchema.optional(),
  cargoType: cargoTypeSchema.optional(),
  origin: z.string().optional(),
  destination: z.string().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional()
});

export type ApiResponse<T> = z.infer<ReturnType<typeof apiResponseSchema<z.ZodType<T>>>>;
export type PaginationParams = z.infer<typeof paginationSchema>;
export type TripFilters = z.infer<typeof tripFilterSchema>;
```

### 3. Form Validation with Error Handling
```typescript
// src/utils/validation.ts
import { z } from 'zod';

export const validateData = <T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string> } => {
  try {
    const validatedData = schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.issues.forEach((issue) => {
        const path = issue.path.join('.');
        errors[path] = issue.message;
      });
      return { success: false, errors };
    }
    throw error;
  }
};

// Usage in components
const handleSubmit = (formData: unknown) => {
  const result = validateData(createTripSchema, formData);
  
  if (result.success) {
    // Use result.data (fully typed)
    createTrip(result.data);
  } else {
    // Handle validation errors
    setFormErrors(result.errors);
  }
};
```

## Best Practices

### 1. Schema Organization
```typescript
// Group related schemas in separate files
// src/schemas/index.ts
export * from './trip';
export * from './user';
export * from './vehicle';
export * from './api';
```

### 2. Reusable Schemas
```typescript
// Common field schemas
export const commonSchemas = {
  id: z.string().uuid(),
  email: z.string().email(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/),
  positiveNumber: z.number().positive(),
  nonEmptyString: z.string().min(1, "This field is required")
};

// Use in other schemas
const userSchema = z.object({
  id: commonSchemas.id,
  email: commonSchemas.email,
  phone: commonSchemas.phone,
  name: commonSchemas.nonEmptyString
});
```

### 3. Environment Variables
```typescript
// src/schemas/env.ts
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  REACT_APP_API_URL: z.string().url(),
  REACT_APP_GOOGLE_MAPS_API_KEY: z.string().min(1)
});

export const env = envSchema.parse(process.env);
```

### 4. Testing Schemas
```typescript
// src/schemas/__tests__/trip.test.ts
import { tripSchema, createTripSchema } from '../trip';

describe('Trip Schema', () => {
  it('should validate a valid trip', () => {
    const validTrip = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      truckId: '123e4567-e89b-12d3-a456-426614174001',
      origin: 'New York',
      destination: 'Boston',
      // ... other fields
    };

    expect(() => tripSchema.parse(validTrip)).not.toThrow();
  });

  it('should reject invalid trip data', () => {
    const invalidTrip = {
      id: 'invalid-uuid',
      origin: '', // empty string
      cargoWeight: -5 // negative weight
    };

    expect(() => tripSchema.parse(invalidTrip)).toThrow();
  });
});
```

## Performance Considerations

1. **Parse vs SafeParse**: Use `safeParse` for user input, `parse` for trusted data
2. **Schema Caching**: Cache compiled schemas for better performance
3. **Lazy Validation**: Use `.lazy()` for recursive or complex schemas
4. **Preprocessing**: Use `.preprocess()` for data transformation before validation