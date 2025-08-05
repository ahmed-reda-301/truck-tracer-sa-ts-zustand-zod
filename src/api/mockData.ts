import { Trip, TripStatus, CargoType } from '../types/trip';

// Mock locations with coordinates
export const mockLocations = {
  'New York': { lat: 40.7128, lng: -74.0060, address: 'New York, NY, USA' },
  'Los Angeles': { lat: 34.0522, lng: -118.2437, address: 'Los Angeles, CA, USA' },
  'Chicago': { lat: 41.8781, lng: -87.6298, address: 'Chicago, IL, USA' },
  'Houston': { lat: 29.7604, lng: -95.3698, address: 'Houston, TX, USA' },
  'Phoenix': { lat: 33.4484, lng: -112.0740, address: 'Phoenix, AZ, USA' },
  'Philadelphia': { lat: 39.9526, lng: -75.1652, address: 'Philadelphia, PA, USA' },
  'San Antonio': { lat: 29.4241, lng: -98.4936, address: 'San Antonio, TX, USA' },
  'San Diego': { lat: 32.7157, lng: -117.1611, address: 'San Diego, CA, USA' },
  'Dallas': { lat: 32.7767, lng: -96.7970, address: 'Dallas, TX, USA' },
  'San Jose': { lat: 37.3382, lng: -121.8863, address: 'San Jose, CA, USA' },
  'Austin': { lat: 30.2672, lng: -97.7431, address: 'Austin, TX, USA' },
  'Jacksonville': { lat: 30.3322, lng: -81.6557, address: 'Jacksonville, FL, USA' },
  'Fort Worth': { lat: 32.7555, lng: -97.3308, address: 'Fort Worth, TX, USA' },
  'Columbus': { lat: 39.9612, lng: -82.9988, address: 'Columbus, OH, USA' },
  'Charlotte': { lat: 35.2271, lng: -80.8431, address: 'Charlotte, NC, USA' },
  'San Francisco': { lat: 37.7749, lng: -122.4194, address: 'San Francisco, CA, USA' },
  'Indianapolis': { lat: 39.7684, lng: -86.1581, address: 'Indianapolis, IN, USA' },
  'Seattle': { lat: 47.6062, lng: -122.3321, address: 'Seattle, WA, USA' },
  'Denver': { lat: 39.7392, lng: -104.9903, address: 'Denver, CO, USA' },
  'Boston': { lat: 42.3601, lng: -71.0589, address: 'Boston, MA, USA' }
};

const cities = Object.keys(mockLocations);
const statuses: TripStatus[] = ['scheduled', 'in-progress', 'completed', 'cancelled', 'delayed'];
const cargoTypes: CargoType[] = ['electronics', 'food', 'furniture', 'clothing', 'machinery', 'chemicals', 'medical', 'automotive', 'other'];

const customerNames = [
  'John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Wilson',
  'Lisa Anderson', 'Robert Taylor', 'Jennifer Martinez', 'William Garcia', 'Mary Rodriguez',
  'James Miller', 'Patricia Hernandez', 'Christopher Lopez', 'Linda Gonzalez', 'Matthew Wilson',
  'Elizabeth Moore', 'Anthony Jackson', 'Barbara Martin', 'Mark Lee', 'Susan Perez'
];

const truckIds = [
  '550e8400-e29b-41d4-a716-446655440001',
  '550e8400-e29b-41d4-a716-446655440002',
  '550e8400-e29b-41d4-a716-446655440003',
  '550e8400-e29b-41d4-a716-446655440004',
  '550e8400-e29b-41d4-a716-446655440005',
  '550e8400-e29b-41d4-a716-446655440006',
  '550e8400-e29b-41d4-a716-446655440007',
  '550e8400-e29b-41d4-a716-446655440008',
  '550e8400-e29b-41d4-a716-446655440009',
  '550e8400-e29b-41d4-a716-446655440010'
];

const driverIds = [
  '660e8400-e29b-41d4-a716-446655440001',
  '660e8400-e29b-41d4-a716-446655440002',
  '660e8400-e29b-41d4-a716-446655440003',
  '660e8400-e29b-41d4-a716-446655440004',
  '660e8400-e29b-41d4-a716-446655440005',
  '660e8400-e29b-41d4-a716-446655440006',
  '660e8400-e29b-41d4-a716-446655440007',
  '660e8400-e29b-41d4-a716-446655440008',
  '660e8400-e29b-41d4-a716-446655440009',
  '660e8400-e29b-41d4-a716-446655440010'
];

// Helper functions
const randomChoice = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

const randomNumber = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

const randomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const generatePhoneNumber = (): string => {
  const areaCode = Math.floor(Math.random() * 900) + 100;
  const exchange = Math.floor(Math.random() * 900) + 100;
  const number = Math.floor(Math.random() * 9000) + 1000;
  return `+1${areaCode}${exchange}${number}`;
};

const generateEmail = (name: string): string => {
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'company.com'];
  const cleanName = name.toLowerCase().replace(/\s+/g, '.');
  return `${cleanName}@${randomChoice(domains)}`;
};

const calculateDistance = (origin: string, destination: string): number => {
  const originCoords = mockLocations[origin as keyof typeof mockLocations];
  const destCoords = mockLocations[destination as keyof typeof mockLocations];
  
  if (!originCoords || !destCoords) return 0;
  
  // Haversine formula for distance calculation
  const R = 3959; // Earth's radius in miles
  const dLat = (destCoords.lat - originCoords.lat) * Math.PI / 180;
  const dLng = (destCoords.lng - originCoords.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(originCoords.lat * Math.PI / 180) * Math.cos(destCoords.lat * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const generateCurrentLocation = (origin: string, destination: string, status: TripStatus) => {
  if (status !== 'in-progress') return undefined;
  
  const originCoords = mockLocations[origin as keyof typeof mockLocations];
  const destCoords = mockLocations[destination as keyof typeof mockLocations];
  
  if (!originCoords || !destCoords) return undefined;
  
  // Generate a point somewhere between origin and destination
  const progress = Math.random(); // 0 to 1
  const lat = originCoords.lat + (destCoords.lat - originCoords.lat) * progress;
  const lng = originCoords.lng + (destCoords.lng - originCoords.lng) * progress;
  
  return {
    lat,
    lng,
    address: `En route from ${origin} to ${destination}`
  };
};

// Generate mock trips
export const generateMockTrips = (count: number = 50): Trip[] => {
  const trips: Trip[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const origin = randomChoice(cities);
    let destination = randomChoice(cities);
    
    // Ensure origin and destination are different
    while (destination === origin) {
      destination = randomChoice(cities);
    }
    
    const status = randomChoice(statuses);
    const customerName = randomChoice(customerNames);
    const cargoType = randomChoice(cargoTypes);
    
    // Generate dates based on status
    let scheduledDeparture: Date;
    let estimatedArrival: Date;
    let actualDeparture: Date | undefined;
    let actualArrival: Date | undefined;
    
    const distance = calculateDistance(origin, destination);
    const estimatedDuration = distance / 60 + randomNumber(2, 8); // Assuming 60 mph average + stops
    
    switch (status) {
      case 'scheduled':
        scheduledDeparture = randomDate(now, new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000));
        estimatedArrival = new Date(scheduledDeparture.getTime() + estimatedDuration * 60 * 60 * 1000);
        break;
      
      case 'in-progress':
        scheduledDeparture = randomDate(new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), now);
        estimatedArrival = new Date(scheduledDeparture.getTime() + estimatedDuration * 60 * 60 * 1000);
        actualDeparture = new Date(scheduledDeparture.getTime() + randomNumber(-30, 30) * 60 * 1000);
        break;
      
      case 'completed':
        scheduledDeparture = randomDate(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000));
        estimatedArrival = new Date(scheduledDeparture.getTime() + estimatedDuration * 60 * 60 * 1000);
        actualDeparture = new Date(scheduledDeparture.getTime() + randomNumber(-30, 30) * 60 * 1000);
        actualArrival = new Date(actualDeparture.getTime() + (estimatedDuration + randomNumber(-2, 4)) * 60 * 60 * 1000);
        break;
      
      case 'delayed':
        scheduledDeparture = randomDate(new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), now);
        estimatedArrival = new Date(scheduledDeparture.getTime() + estimatedDuration * 60 * 60 * 1000);
        actualDeparture = new Date(scheduledDeparture.getTime() + randomNumber(60, 240) * 60 * 1000); // 1-4 hours delay
        break;
      
      case 'cancelled':
        scheduledDeparture = randomDate(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000));
        estimatedArrival = new Date(scheduledDeparture.getTime() + estimatedDuration * 60 * 60 * 1000);
        break;
    }
    
    const trip: Trip = {
      id: `trip-${String(i + 1).padStart(3, '0')}-${Date.now()}`,
      truckId: randomChoice(truckIds),
      driverId: randomChoice(driverIds),
      origin,
      destination,
      originCoords: mockLocations[origin as keyof typeof mockLocations],
      destinationCoords: mockLocations[destination as keyof typeof mockLocations],
      currentLocation: generateCurrentLocation(origin, destination, status),
      cargoType,
      cargoWeight: Math.round(randomNumber(0.5, 25) * 100) / 100,
      cargoDescription: `${formatCargoType(cargoType)} shipment`,
      scheduledDeparture,
      estimatedArrival,
      actualDeparture,
      actualArrival,
      status,
      customerName,
      customerEmail: generateEmail(customerName),
      customerPhone: generatePhoneNumber(),
      price: Math.round(randomNumber(500, 5000) * 100) / 100,
      distance: Math.round(distance * 100) / 100,
      estimatedDuration: Math.round(estimatedDuration * 100) / 100,
      notes: Math.random() > 0.7 ? `Special handling required for ${cargoType}` : undefined,
      createdAt: randomDate(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000), now),
      updatedAt: randomDate(scheduledDeparture, now)
    };
    
    trips.push(trip);
  }
  
  // Sort by creation date (newest first)
  return trips.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

function formatCargoType(cargoType: CargoType): string {
  return cargoType
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Generate initial mock data
export const mockTrips = generateMockTrips(100);

// Export for use in components
export { cities as mockCities, statuses as mockStatuses, cargoTypes as mockCargoTypes };