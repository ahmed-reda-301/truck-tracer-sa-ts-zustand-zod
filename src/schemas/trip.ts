import { z } from 'zod';

// Saudi Arabian cities
export const saudiCities = [
  'Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam', 'Khobar', 'Dhahran',
  'Tabuk', 'Buraidah', 'Khamis Mushait', 'Hail', 'Taif', 'Jubail', 'Yanbu', 'Abha',
  'Najran', 'Jazan', 'Arar', 'Sakaka', 'Qatif', 'Al-Ahsa', 'Al-Baha'
] as const;

// Trip statuses
export const tripStatuses = [
  'scheduled', 'in-progress', 'completed', 'cancelled', 'delayed'
] as const;

// Cargo types
export const cargoTypes = [
  'food-products', 'construction-materials', 'electronics', 'clothing', 'furniture',
  'chemicals', 'medical-supplies', 'fuel', 'vehicles', 'other'
] as const;

// Truck schema
export const truckSchema = z.object({
  id: z.string(),
  plateNumber: z
    .string()
    .min(1, 'Plate number is required')
    .regex(/^[A-Z]{1,3}\s*\d{1,4}$/, 'Invalid plate number format (example: ABC 1234)'),
  driverName: z
    .string()
    .min(2, 'Driver name is required')
    .regex(/^[a-zA-Z\s]+$/, 'Driver name must contain only letters and spaces'),
  driverPhone: z
    .string()
    .regex(/^(05|5)[0-9]{8}$/, 'Driver phone must start with 05 and contain 10 digits'),
  capacity: z
    .number()
    .min(1, 'Truck capacity must be greater than zero')
    .max(50, 'Truck capacity cannot exceed 50 tons'),
  currentLocation: z.object({
    lat: z.number().min(16).max(32), // Saudi Arabia boundaries approximately
    lng: z.number().min(34).max(56),
    address: z.string().min(1, 'Address is required'),
  }),
  isActive: z.boolean().default(true),
});

// Base trip schema without refinements
const baseTripSchema = z.object({
  id: z.string(),
  truckId: z.string().min(1, 'Truck ID is required'),
  origin: z.enum(saudiCities, {
    errorMap: () => ({ message: 'Please select origin city from the list' })
  }),
  destination: z.enum(saudiCities, {
    errorMap: () => ({ message: 'Please select destination city from the list' })
  }),
  cargoType: z.enum(cargoTypes, {
    errorMap: () => ({ message: 'Please select cargo type from the list' })
  }),
  cargoWeight: z
    .number()
    .min(0.1, 'Cargo weight must be greater than zero')
    .max(50, 'Cargo weight cannot exceed 50 tons'),
  scheduledDeparture: z
    .string()
    .min(1, 'Scheduled departure is required')
    .refine((date) => new Date(date) > new Date(), {
      message: 'Departure date must be in the future'
    }),
  estimatedArrival: z
    .string()
    .min(1, 'Estimated arrival is required'),
  status: z.enum(tripStatuses).default('scheduled'),
  customerName: z
    .string()
    .min(2, 'Customer name is required')
    .regex(/^[a-zA-Z\s]+$/, 'Customer name must contain only letters and spaces'),
  customerPhone: z
    .string()
    .regex(/^(05|5)[0-9]{8}$/, 'Customer phone must start with 05 and contain 10 digits'),
  price: z
    .number()
    .min(1, 'Trip price must be greater than zero'),
  notes: z.string().optional(),
  createdAt: z.string().default(() => new Date().toISOString()),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

// Trip schema with refinements
export const tripSchema = baseTripSchema.refine((data) => new Date(data.estimatedArrival) > new Date(data.scheduledDeparture), {
  message: 'Estimated arrival must be after scheduled departure',
  path: ['estimatedArrival'],
}).refine((data) => data.origin !== data.destination, {
  message: 'Origin city must be different from destination city',
  path: ['destination'],
});

// Schema for creating new trip (without id & timestamps) - use base schema then add refinements
const baseCreateTripSchema = baseTripSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const createTripSchema = baseCreateTripSchema.refine((data) => new Date(data.estimatedArrival) > new Date(data.scheduledDeparture), {
  message: 'Estimated arrival must be after scheduled departure',
  path: ['estimatedArrival'],
}).refine((data) => data.origin !== data.destination, {
  message: 'Origin city must be different from destination city',
  path: ['destination'],
});

// TypeScript types inferred from schemas
export type Truck = z.infer<typeof truckSchema>;
export type Trip = z.infer<typeof tripSchema>;
export type CreateTripData = z.infer<typeof createTripSchema>;
export type TripStatus = typeof tripStatuses[number];
export type CargoType = typeof cargoTypes[number];
export type SaudiCity = typeof saudiCities[number];