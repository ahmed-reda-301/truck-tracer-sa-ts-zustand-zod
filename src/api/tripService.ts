import { 
  Trip, 
  CreateTripData, 
  UpdateTripData, 
  TripFilters, 
  PaginationParams,
  ApiResponse,
  createTripSchema,
  updateTripSchema,
  tripFilterSchema,
  paginationSchema
} from '../types/trip';
import { mockTrips, mockLocations } from './mockData';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory storage for mock data
let tripsData: Trip[] = [...mockTrips];

class TripService {
  /**
   * Get trips with filtering, pagination, and sorting
   */
  async getTrips(params: Partial<TripFilters & PaginationParams> = {}): Promise<ApiResponse<Trip[]>> {
    await delay(500); // Simulate network delay
    
    try {
      // Validate parameters
      const validatedFilters = tripFilterSchema.partial().parse(params);
      const validatedPagination = paginationSchema.partial().parse(params);
      
      let filteredTrips = [...tripsData];
      
      // Apply filters
      if (validatedFilters.status) {
        filteredTrips = filteredTrips.filter(trip => trip.status === validatedFilters.status);
      }
      
      if (validatedFilters.cargoType) {
        filteredTrips = filteredTrips.filter(trip => trip.cargoType === validatedFilters.cargoType);
      }
      
      if (validatedFilters.origin) {
        filteredTrips = filteredTrips.filter(trip => 
          trip.origin.toLowerCase().includes(validatedFilters.origin!.toLowerCase())
        );
      }
      
      if (validatedFilters.destination) {
        filteredTrips = filteredTrips.filter(trip => 
          trip.destination.toLowerCase().includes(validatedFilters.destination!.toLowerCase())
        );
      }
      
      if (validatedFilters.customerName) {
        filteredTrips = filteredTrips.filter(trip => 
          trip.customerName.toLowerCase().includes(validatedFilters.customerName!.toLowerCase())
        );
      }
      
      if (validatedFilters.dateFrom) {
        filteredTrips = filteredTrips.filter(trip => 
          trip.scheduledDeparture >= validatedFilters.dateFrom!
        );
      }
      
      if (validatedFilters.dateTo) {
        filteredTrips = filteredTrips.filter(trip => 
          trip.scheduledDeparture <= validatedFilters.dateTo!
        );
      }
      
      if (validatedFilters.minPrice) {
        filteredTrips = filteredTrips.filter(trip => trip.price >= validatedFilters.minPrice!);
      }
      
      if (validatedFilters.maxPrice) {
        filteredTrips = filteredTrips.filter(trip => trip.price <= validatedFilters.maxPrice!);
      }
      
      // Apply sorting
      const { sortBy = 'createdAt', sortOrder = 'desc' } = validatedPagination;
      filteredTrips.sort((a, b) => {
        let aValue: any = a[sortBy as keyof Trip];
        let bValue: any = b[sortBy as keyof Trip];
        
        // Handle date sorting
        if (aValue instanceof Date && bValue instanceof Date) {
          aValue = aValue.getTime();
          bValue = bValue.getTime();
        }
        
        // Handle string sorting
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }
        
        if (sortOrder === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
      
      // Apply pagination
      const { page = 1, limit = 10 } = validatedPagination;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedTrips = filteredTrips.slice(startIndex, endIndex);
      
      return {
        success: true,
        data: paginatedTrips,
        meta: {
          total: filteredTrips.length,
          page,
          limit,
          totalPages: Math.ceil(filteredTrips.length / limit)
        }
      };
    } catch (error) {
      throw new Error(`Failed to fetch trips: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Get a single trip by ID
   */
  async getTripById(id: string): Promise<ApiResponse<Trip>> {
    await delay(200);
    
    const trip = tripsData.find(t => t.id === id);
    
    if (!trip) {
      throw new Error(`Trip with ID ${id} not found`);
    }
    
    return {
      success: true,
      data: trip
    };
  }
  
  /**
   * Create a new trip
   */
  async createTrip(data: CreateTripData): Promise<ApiResponse<Trip>> {
    await delay(800);
    
    try {
      // Validate input data
      const validatedData = createTripSchema.parse(data);
      
      // Generate new trip
      const newTrip: Trip = {
        id: `trip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ...validatedData,
        status: 'scheduled', // Default status for new trips
        originCoords: mockLocations[validatedData.origin as keyof typeof mockLocations],
        destinationCoords: mockLocations[validatedData.destination as keyof typeof mockLocations],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Add to mock data
      tripsData.unshift(newTrip);
      
      return {
        success: true,
        data: newTrip,
        message: 'Trip created successfully'
      };
    } catch (error) {
      throw new Error(`Failed to create trip: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Update an existing trip
   */
  async updateTrip(id: string, data: Partial<UpdateTripData>): Promise<ApiResponse<Trip>> {
    await delay(600);
    
    try {
      // Find existing trip
      const existingTripIndex = tripsData.findIndex(t => t.id === id);
      
      if (existingTripIndex === -1) {
        throw new Error(`Trip with ID ${id} not found`);
      }
      
      // Validate update data
      const validatedData = updateTripSchema.partial().parse({ id, ...data });
      
      // Update trip
      const updatedTrip: Trip = {
        ...tripsData[existingTripIndex],
        ...validatedData,
        updatedAt: new Date()
      };
      
      // Update coordinates if origin/destination changed
      if (validatedData.origin) {
        updatedTrip.originCoords = mockLocations[validatedData.origin as keyof typeof mockLocations];
      }
      if (validatedData.destination) {
        updatedTrip.destinationCoords = mockLocations[validatedData.destination as keyof typeof mockLocations];
      }
      
      tripsData[existingTripIndex] = updatedTrip;
      
      return {
        success: true,
        data: updatedTrip,
        message: 'Trip updated successfully'
      };
    } catch (error) {
      throw new Error(`Failed to update trip: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Delete a trip
   */
  async deleteTrip(id: string): Promise<ApiResponse<null>> {
    await delay(400);
    
    const tripIndex = tripsData.findIndex(t => t.id === id);
    
    if (tripIndex === -1) {
      throw new Error(`Trip with ID ${id} not found`);
    }
    
    tripsData.splice(tripIndex, 1);
    
    return {
      success: true,
      data: null,
      message: 'Trip deleted successfully'
    };
  }
  
  /**
   * Get trip statistics
   */
  async getTripStats(): Promise<ApiResponse<{
    total: number;
    byStatus: Record<string, number>;
    byCargoType: Record<string, number>;
    totalRevenue: number;
    averagePrice: number;
    averageDistance: number;
  }>> {
    await delay(300);
    
    const stats = {
      total: tripsData.length,
      byStatus: {} as Record<string, number>,
      byCargoType: {} as Record<string, number>,
      totalRevenue: 0,
      averagePrice: 0,
      averageDistance: 0
    };
    
    tripsData.forEach(trip => {
      // Count by status
      stats.byStatus[trip.status] = (stats.byStatus[trip.status] || 0) + 1;
      
      // Count by cargo type
      stats.byCargoType[trip.cargoType] = (stats.byCargoType[trip.cargoType] || 0) + 1;
      
      // Sum revenue
      stats.totalRevenue += trip.price;
      
      // Sum distance
      if (trip.distance) {
        stats.averageDistance += trip.distance;
      }
    });
    
    stats.averagePrice = stats.totalRevenue / stats.total;
    stats.averageDistance = stats.averageDistance / tripsData.filter(t => t.distance).length;
    
    return {
      success: true,
      data: stats
    };
  }
  
  /**
   * Update trip status
   */
  async updateTripStatus(id: string, status: Trip['status']): Promise<ApiResponse<Trip>> {
    await delay(300);
    
    const tripIndex = tripsData.findIndex(t => t.id === id);
    
    if (tripIndex === -1) {
      throw new Error(`Trip with ID ${id} not found`);
    }
    
    const updatedTrip = {
      ...tripsData[tripIndex],
      status,
      updatedAt: new Date()
    };
    
    // Update actual departure/arrival based on status
    if (status === 'in-progress' && !updatedTrip.actualDeparture) {
      updatedTrip.actualDeparture = new Date();
    }
    
    if (status === 'completed' && !updatedTrip.actualArrival) {
      updatedTrip.actualArrival = new Date();
    }
    
    tripsData[tripIndex] = updatedTrip;
    
    return {
      success: true,
      data: updatedTrip,
      message: `Trip status updated to ${status}`
    };
  }
  
  /**
   * Get active trips (for map display)
   */
  async getActiveTrips(): Promise<ApiResponse<Trip[]>> {
    await delay(200);
    
    const activeTrips = tripsData.filter(trip => 
      trip.status === 'in-progress' || trip.status === 'scheduled'
    );
    
    return {
      success: true,
      data: activeTrips
    };
  }
  
  /**
   * Search trips by text
   */
  async searchTrips(query: string): Promise<ApiResponse<Trip[]>> {
    await delay(400);
    
    if (!query.trim()) {
      return {
        success: true,
        data: []
      };
    }
    
    const searchQuery = query.toLowerCase();
    const results = tripsData.filter(trip => 
      trip.id.toLowerCase().includes(searchQuery) ||
      trip.origin.toLowerCase().includes(searchQuery) ||
      trip.destination.toLowerCase().includes(searchQuery) ||
      trip.customerName.toLowerCase().includes(searchQuery) ||
      trip.cargoType.toLowerCase().includes(searchQuery)
    );
    
    return {
      success: true,
      data: results.slice(0, 20) // Limit search results
    };
  }
}

// Export singleton instance
export const tripService = new TripService();

// Export class for testing
export { TripService };