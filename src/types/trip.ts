import { z } from 'zod';

// Enums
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
  'medical',
  'automotive',
  'other'
]);

// Location schema
export const locationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().min(1, 'Address is required')
});

// Base trip schema without refinements
const baseTripSchema = z.object({
  id: z.string().uuid(),
  truckId: z.string().uuid(),
  driverId: z.string().uuid(),
  origin: z.string().min(2, 'Origin is required'),
  destination: z.string().min(2, 'Destination is required'),
  originCoords: locationSchema.optional(),
  destinationCoords: locationSchema.optional(),
  currentLocation: locationSchema.optional(),
  cargoType: cargoTypeSchema,
  cargoWeight: z.number()
    .positive('Weight must be positive')
    .max(50, 'Weight cannot exceed 50 tons'),
  cargoDescription: z.string().optional(),
  scheduledDeparture: z.date(),
  estimatedArrival: z.date(),
  actualDeparture: z.date().optional(),
  actualArrival: z.date().optional(),
  status: tripStatusSchema.default('scheduled'),
  customerName: z.string().min(2, 'Customer name is required'),
  customerEmail: z.string().email('Invalid email address'),
  customerPhone: z.string()
    .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
  price: z.number()
    .positive('Price must be positive')
    .multipleOf(0.01, 'Price must have at most 2 decimal places'),
  distance: z.number().positive().optional(),
  estimatedDuration: z.number().positive().optional(), // in hours
  notes: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date())
});

// Trip schema with refinements
export const tripSchema = baseTripSchema.refine(
  (data) => data.estimatedArrival > data.scheduledDeparture,
  {
    message: 'Estimated arrival must be after scheduled departure',
    path: ['estimatedArrival']
  }
).refine(
  (data) => data.origin !== data.destination,
  {
    message: 'Origin and destination must be different',
    path: ['destination']
  }
);

// Create trip schema (without auto-generated fields)
export const createTripSchema = baseTripSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  actualDeparture: true,
  actualArrival: true,
  currentLocation: true,
  status: true
}).extend({
  scheduledDeparture: z.string().or(z.date()).transform((val) => 
    typeof val === 'string' ? new Date(val) : val
  ),
  estimatedArrival: z.string().or(z.date()).transform((val) => 
    typeof val === 'string' ? new Date(val) : val
  )
}).refine(
  (data) => data.estimatedArrival > data.scheduledDeparture,
  {
    message: 'Estimated arrival must be after scheduled departure',
    path: ['estimatedArrival']
  }
).refine(
  (data) => data.origin !== data.destination,
  {
    message: 'Origin and destination must be different',
    path: ['destination']
  }
);

// Update trip schema
export const updateTripSchema = baseTripSchema.partial().required({ id: true });

// Filter schema
export const tripFilterSchema = z.object({
  status: tripStatusSchema.optional(),
  cargoType: cargoTypeSchema.optional(),
  origin: z.string().optional(),
  destination: z.string().optional(),
  customerName: z.string().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional()
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc')
});

// API Response schemas
export const apiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema,
    message: z.string().optional(),
    meta: z.object({
      total: z.number(),
      page: z.number(),
      limit: z.number(),
      totalPages: z.number()
    }).optional()
  });

export const apiErrorSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  details: z.record(z.string()).optional()
});

// Type exports
export type Trip = z.infer<typeof tripSchema>;
export type CreateTripData = z.infer<typeof createTripSchema>;
export type UpdateTripData = z.infer<typeof updateTripSchema>;
export type TripStatus = z.infer<typeof tripStatusSchema>;
export type CargoType = z.infer<typeof cargoTypeSchema>;
export type Location = z.infer<typeof locationSchema>;
export type TripFilters = z.infer<typeof tripFilterSchema>;
export type PaginationParams = z.infer<typeof paginationSchema>;
export type ApiResponse<T> = z.infer<ReturnType<typeof apiResponseSchema<z.ZodType<T>>>>;
export type ApiError = z.infer<typeof apiErrorSchema>;

// Constants
export const TRIP_STATUSES = tripStatusSchema.options;
export const CARGO_TYPES = cargoTypeSchema.options;

// Helper functions
export const getTripStatusColor = (status: TripStatus): string => {
  switch (status) {
    case 'completed':
      return '#10b981'; // green
    case 'in-progress':
      return '#3b82f6'; // blue
    case 'scheduled':
      return '#f59e0b'; // yellow
    case 'delayed':
      return '#ef4444'; // red
    case 'cancelled':
      return '#6b7280'; // gray
    default:
      return '#6b7280';
  }
};

export const getTripStatusSeverity = (status: TripStatus): 'success' | 'info' | 'warning' | 'danger' => {
  switch (status) {
    case 'completed':
      return 'success';
    case 'in-progress':
      return 'info';
    case 'scheduled':
      return 'warning';
    case 'delayed':
    case 'cancelled':
      return 'danger';
    default:
      return 'info';
  }
};

export const formatCargoType = (cargoType: CargoType): string => {
  return cargoType
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const calculateTripDuration = (departure: Date, arrival: Date): number => {
  return Math.abs(arrival.getTime() - departure.getTime()) / (1000 * 60 * 60); // hours
};

export const formatDuration = (hours: number): string => {
  const days = Math.floor(hours / 24);
  const remainingHours = Math.floor(hours % 24);
  const minutes = Math.floor((hours % 1) * 60);

  if (days > 0) {
    return `${days}d ${remainingHours}h ${minutes}m`;
  } else if (remainingHours > 0) {
    return `${remainingHours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
};