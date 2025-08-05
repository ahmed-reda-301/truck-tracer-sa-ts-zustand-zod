import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { tripService } from '../api/tripService';
import type { 
  Trip, 
  CreateTripData, 
  UpdateTripData, 
  TripFilters, 
  PaginationParams,
  TripStatus 
} from '../types/trip';

interface TripState {
  // Data
  trips: Trip[];
  selectedTrip: Trip | null;
  activeTrips: Trip[]; // For map display
  
  // UI State
  loading: boolean;
  error: string | null;
  
  // Filters and Pagination
  filters: TripFilters;
  pagination: PaginationParams & {
    total: number;
    totalPages: number;
  };
  
  // Search
  searchQuery: string;
  searchResults: Trip[];
  searchLoading: boolean;
  
  // Statistics
  stats: {
    total: number;
    byStatus: Record<string, number>;
    byCargoType: Record<string, number>;
    totalRevenue: number;
    averagePrice: number;
    averageDistance: number;
  } | null;
  statsLoading: boolean;
}

interface TripActions {
  // Trip CRUD operations
  fetchTrips: (params?: Partial<TripFilters & PaginationParams>) => Promise<void>;
  fetchTripById: (id: string) => Promise<Trip | null>;
  createTrip: (data: CreateTripData) => Promise<Trip>;
  updateTrip: (id: string, data: Partial<UpdateTripData>) => Promise<Trip>;
  deleteTrip: (id: string) => Promise<void>;
  
  // Status updates
  updateTripStatus: (id: string, status: TripStatus) => Promise<void>;
  
  // Active trips for map
  fetchActiveTrips: () => Promise<void>;
  
  // Search
  searchTrips: (query: string) => Promise<void>;
  clearSearch: () => void;
  
  // Statistics
  fetchStats: () => Promise<void>;
  
  // UI State management
  selectTrip: (trip: Trip | null) => void;
  setFilters: (filters: Partial<TripFilters>) => void;
  clearFilters: () => void;
  setPagination: (pagination: Partial<PaginationParams>) => void;
  setPage: (page: number) => void;
  clearError: () => void;
  
  // Optimistic updates
  optimisticUpdateTrip: (id: string, updates: Partial<Trip>) => void;
  revertOptimisticUpdate: (id: string, originalTrip: Trip) => void;
}

type TripStore = TripState & TripActions;

const initialState: TripState = {
  trips: [],
  selectedTrip: null,
  activeTrips: [],
  loading: false,
  error: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
    total: 0,
    totalPages: 0
  },
  searchQuery: '',
  searchResults: [],
  searchLoading: false,
  stats: null,
  statsLoading: false
};

export const useTripStore = create<TripStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        ...initialState,
        
        // Fetch trips with filters and pagination
        fetchTrips: async (params = {}) => {
          const currentState = get();
          const mergedParams = {
            ...currentState.filters,
            ...currentState.pagination,
            ...params
          };
          
          set((state) => {
            state.loading = true;
            state.error = null;
          });
          
          try {
            const response = await tripService.getTrips(mergedParams);
            
            set((state) => {
              state.trips = response.data;
              state.pagination = {
                ...state.pagination,
                ...response.meta,
                page: response.meta?.page || 1,
                total: response.meta?.total || 0,
                totalPages: response.meta?.totalPages || 0
              };
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to fetch trips';
              state.loading = false;
            });
          }
        },
        
        // Fetch single trip by ID
        fetchTripById: async (id: string) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });
          
          try {
            const response = await tripService.getTripById(id);
            
            set((state) => {
              state.loading = false;
            });
            
            return response.data;
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to fetch trip';
              state.loading = false;
            });
            return null;
          }
        },
        
        // Create new trip
        createTrip: async (data: CreateTripData) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });
          
          try {
            const response = await tripService.createTrip(data);
            
            set((state) => {
              state.trips.unshift(response.data);
              state.pagination.total += 1;
              state.loading = false;
            });
            
            return response.data;
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to create trip';
              state.loading = false;
            });
            throw error;
          }
        },
        
        // Update existing trip
        updateTrip: async (id: string, data: Partial<UpdateTripData>) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });
          
          try {
            const response = await tripService.updateTrip(id, data);
            
            set((state) => {
              const index = state.trips.findIndex(trip => trip.id === id);
              if (index !== -1) {
                state.trips[index] = response.data;
              }
              
              if (state.selectedTrip?.id === id) {
                state.selectedTrip = response.data;
              }
              
              // Update active trips if this trip is active
              const activeIndex = state.activeTrips.findIndex(trip => trip.id === id);
              if (activeIndex !== -1) {
                state.activeTrips[activeIndex] = response.data;
              }
              
              state.loading = false;
            });
            
            return response.data;
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update trip';
              state.loading = false;
            });
            throw error;
          }
        },
        
        // Delete trip
        deleteTrip: async (id: string) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });
          
          try {
            await tripService.deleteTrip(id);
            
            set((state) => {
              state.trips = state.trips.filter(trip => trip.id !== id);
              state.activeTrips = state.activeTrips.filter(trip => trip.id !== id);
              
              if (state.selectedTrip?.id === id) {
                state.selectedTrip = null;
              }
              
              state.pagination.total = Math.max(0, state.pagination.total - 1);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete trip';
              state.loading = false;
            });
            throw error;
          }
        },
        
        // Update trip status
        updateTripStatus: async (id: string, status: TripStatus) => {
          // Optimistic update
          const originalTrip = get().trips.find(t => t.id === id);
          if (!originalTrip) return;
          
          get().optimisticUpdateTrip(id, { status });
          
          try {
            const response = await tripService.updateTripStatus(id, status);
            
            set((state) => {
              const index = state.trips.findIndex(trip => trip.id === id);
              if (index !== -1) {
                state.trips[index] = response.data;
              }
              
              if (state.selectedTrip?.id === id) {
                state.selectedTrip = response.data;
              }
              
              // Update active trips
              const activeIndex = state.activeTrips.findIndex(trip => trip.id === id);
              if (activeIndex !== -1) {
                if (status === 'in-progress' || status === 'scheduled') {
                  state.activeTrips[activeIndex] = response.data;
                } else {
                  state.activeTrips.splice(activeIndex, 1);
                }
              } else if (status === 'in-progress' || status === 'scheduled') {
                state.activeTrips.push(response.data);
              }
            });
          } catch (error) {
            // Revert optimistic update on error
            get().revertOptimisticUpdate(id, originalTrip);
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update trip status';
            });
            throw error;
          }
        },
        
        // Fetch active trips for map
        fetchActiveTrips: async () => {
          try {
            const response = await tripService.getActiveTrips();
            
            set((state) => {
              state.activeTrips = response.data;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to fetch active trips';
            });
          }
        },
        
        // Search trips
        searchTrips: async (query: string) => {
          set((state) => {
            state.searchQuery = query;
            state.searchLoading = true;
          });
          
          try {
            const response = await tripService.searchTrips(query);
            
            set((state) => {
              state.searchResults = response.data;
              state.searchLoading = false;
            });
          } catch (error) {
            set((state) => {
              state.searchResults = [];
              state.searchLoading = false;
              state.error = error instanceof Error ? error.message : 'Search failed';
            });
          }
        },
        
        // Clear search
        clearSearch: () => {
          set((state) => {
            state.searchQuery = '';
            state.searchResults = [];
            state.searchLoading = false;
          });
        },
        
        // Fetch statistics
        fetchStats: async () => {
          set((state) => {
            state.statsLoading = true;
          });
          
          try {
            const response = await tripService.getTripStats();
            
            set((state) => {
              state.stats = response.data;
              state.statsLoading = false;
            });
          } catch (error) {
            set((state) => {
              state.statsLoading = false;
              state.error = error instanceof Error ? error.message : 'Failed to fetch statistics';
            });
          }
        },
        
        // Select trip
        selectTrip: (trip: Trip | null) => {
          set((state) => {
            state.selectedTrip = trip;
          });
        },
        
        // Set filters
        setFilters: (newFilters: Partial<TripFilters>) => {
          set((state) => {
            state.filters = { ...state.filters, ...newFilters };
            state.pagination.page = 1; // Reset to first page when filtering
          });
        },
        
        // Clear filters
        clearFilters: () => {
          set((state) => {
            state.filters = {};
            state.pagination.page = 1;
          });
        },
        
        // Set pagination
        setPagination: (newPagination: Partial<PaginationParams>) => {
          set((state) => {
            state.pagination = { ...state.pagination, ...newPagination };
          });
        },
        
        // Set page
        setPage: (page: number) => {
          set((state) => {
            state.pagination.page = page;
          });
        },
        
        // Clear error
        clearError: () => {
          set((state) => {
            state.error = null;
          });
        },
        
        // Optimistic update
        optimisticUpdateTrip: (id: string, updates: Partial<Trip>) => {
          set((state) => {
            const index = state.trips.findIndex(trip => trip.id === id);
            if (index !== -1) {
              state.trips[index] = { ...state.trips[index], ...updates };
            }
            
            if (state.selectedTrip?.id === id) {
              state.selectedTrip = { ...state.selectedTrip, ...updates };
            }
            
            const activeIndex = state.activeTrips.findIndex(trip => trip.id === id);
            if (activeIndex !== -1) {
              state.activeTrips[activeIndex] = { ...state.activeTrips[activeIndex], ...updates };
            }
          });
        },
        
        // Revert optimistic update
        revertOptimisticUpdate: (id: string, originalTrip: Trip) => {
          set((state) => {
            const index = state.trips.findIndex(trip => trip.id === id);
            if (index !== -1) {
              state.trips[index] = originalTrip;
            }
            
            if (state.selectedTrip?.id === id) {
              state.selectedTrip = originalTrip;
            }
            
            const activeIndex = state.activeTrips.findIndex(trip => trip.id === id);
            if (activeIndex !== -1) {
              state.activeTrips[activeIndex] = originalTrip;
            }
          });
        }
      })),
      {
        name: 'trip-store',
        partialize: (state) => ({
          filters: state.filters,
          pagination: {
            ...state.pagination,
            page: 1, // Don't persist current page
            total: 0,
            totalPages: 0
          }
        })
      }
    ),
    { name: 'TripStore' }
  )
);

// Individual selector hooks
export const useTrips = () => useTripStore((state) => state.trips);
export const useSelectedTrip = () => useTripStore((state) => state.selectedTrip);
export const useActiveTrips = () => useTripStore((state) => state.activeTrips);
export const useTripLoading = () => useTripStore((state) => state.loading);
export const useTripError = () => useTripStore((state) => state.error);
export const useTripFilters = () => useTripStore((state) => state.filters);
export const useTripPagination = () => useTripStore((state) => state.pagination);
export const useSearchQuery = () => useTripStore((state) => state.searchQuery);
export const useSearchResults = () => useTripStore((state) => state.searchResults);
export const useSearchLoading = () => useTripStore((state) => state.searchLoading);
export const useTripStats = () => useTripStore((state) => state.stats);
export const useStatsLoading = () => useTripStore((state) => state.statsLoading);

// Computed selector hooks
export const useTripCount = () => useTripStore((state) => state.trips.length);
export const useActiveTripCount = () => useTripStore((state) => 
  state.trips.filter(trip => trip.status === 'in-progress').length
);
export const useCompletedTripCount = () => useTripStore((state) => 
  state.trips.filter(trip => trip.status === 'completed').length
);
export const useScheduledTripCount = () => useTripStore((state) => 
  state.trips.filter(trip => trip.status === 'scheduled').length
);
export const useTotalRevenue = () => useTripStore((state) => 
  state.trips.reduce((sum, trip) => sum + trip.price, 0)
);
export const useAveragePrice = () => useTripStore((state) => {
  const trips = state.trips;
  return trips.length > 0 ? trips.reduce((sum, trip) => sum + trip.price, 0) / trips.length : 0;
});

// Filter helpers
export const useHasActiveFilters = () => useTripStore((state) => 
  Object.keys(state.filters).length > 0
);
export const useIsFirstPage = () => useTripStore((state) => state.pagination.page === 1);
export const useIsLastPage = () => useTripStore((state) => 
  state.pagination.page >= state.pagination.totalPages
);

// Trip by status
export const useTripsByStatus = (status: TripStatus) => useTripStore((state) => 
  state.trips.filter(trip => trip.status === status)
);

// Recent trips
export const useRecentTrips = (limit: number = 5) => useTripStore((state) => 
  state.trips
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit)
);

// Selectors object for backward compatibility
export const useTripSelectors = {
  trips: useTrips,
  selectedTrip: useSelectedTrip,
  activeTrips: useActiveTrips,
  loading: useTripLoading,
  error: useTripError,
  filters: useTripFilters,
  pagination: useTripPagination,
  searchQuery: useSearchQuery,
  searchResults: useSearchResults,
  searchLoading: useSearchLoading,
  stats: useTripStats,
  statsLoading: useStatsLoading,
  tripCount: useTripCount,
  activeTripCount: useActiveTripCount,
  completedTripCount: useCompletedTripCount,
  scheduledTripCount: useScheduledTripCount,
  totalRevenue: useTotalRevenue,
  averagePrice: useAveragePrice,
  hasActiveFilters: useHasActiveFilters,
  isFirstPage: useIsFirstPage,
  isLastPage: useIsLastPage,
  tripsByStatus: useTripsByStatus,
  recentTrips: useRecentTrips,
};

// Action hooks for easier usage
export const useTripActions = () => {
  const store = useTripStore();
  
  return {
    fetchTrips: store.fetchTrips,
    fetchTripById: store.fetchTripById,
    createTrip: store.createTrip,
    updateTrip: store.updateTrip,
    deleteTrip: store.deleteTrip,
    updateTripStatus: store.updateTripStatus,
    fetchActiveTrips: store.fetchActiveTrips,
    searchTrips: store.searchTrips,
    clearSearch: store.clearSearch,
    fetchStats: store.fetchStats,
    selectTrip: store.selectTrip,
    setFilters: store.setFilters,
    clearFilters: store.clearFilters,
    setPagination: store.setPagination,
    setPage: store.setPage,
    clearError: store.clearError
  };
};