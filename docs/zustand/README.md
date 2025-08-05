# Zustand Documentation & Usage Guide

## Overview
Zustand is a small, fast, and scalable state management solution for React. It provides a simple API without boilerplate code.

## Installation
```bash
npm install zustand
```

## Basic Usage

### 1. Creating a Store
```typescript
import { create } from 'zustand';

interface CounterState {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
}

const useCounterStore = create<CounterState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 })
}));

// Using in component
const Counter = () => {
  const { count, increment, decrement, reset } = useCounterStore();
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
};
```

### 2. Async Actions
```typescript
interface UserState {
  users: User[];
  loading: boolean;
  error: string | null;
  fetchUsers: () => Promise<void>;
  addUser: (user: Omit<User, 'id'>) => Promise<void>;
}

const useUserStore = create<UserState>((set, get) => ({
  users: [],
  loading: false,
  error: null,
  
  fetchUsers: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/users');
      const users = await response.json();
      set({ users, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },
  
  addUser: async (userData) => {
    set({ loading: true });
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const newUser = await response.json();
      set((state) => ({
        users: [...state.users, newUser],
        loading: false
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  }
}));
```

### 3. Selectors for Performance
```typescript
// Instead of subscribing to entire store
const BadComponent = () => {
  const store = useUserStore(); // Re-renders on any store change
  return <div>{store.users.length}</div>;
};

// Use selectors to subscribe to specific parts
const GoodComponent = () => {
  const userCount = useUserStore((state) => state.users.length);
  return <div>{userCount}</div>;
};

// Multiple selectors
const UserList = () => {
  const users = useUserStore((state) => state.users);
  const loading = useUserStore((state) => state.loading);
  const fetchUsers = useUserStore((state) => state.fetchUsers);
  
  // Or use shallow comparison for multiple values
  const { users, loading, fetchUsers } = useUserStore(
    (state) => ({
      users: state.users,
      loading: state.loading,
      fetchUsers: state.fetchUsers
    }),
    shallow
  );
};
```

## Advanced Patterns

### 1. Store Slices
```typescript
// Create separate slices for different domains
interface AuthSlice {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

interface TripsSlice {
  trips: Trip[];
  selectedTrip: Trip | null;
  loading: boolean;
  fetchTrips: () => Promise<void>;
  selectTrip: (trip: Trip) => void;
}

// Combine slices
type AppState = AuthSlice & TripsSlice;

const createAuthSlice: StateCreator<AppState, [], [], AuthSlice> = (set, get) => ({
  user: null,
  isAuthenticated: false,
  login: async (credentials) => {
    // Login logic
    const user = await authService.login(credentials);
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    set({ user: null, isAuthenticated: false });
  }
});

const createTripsSlice: StateCreator<AppState, [], [], TripsSlice> = (set, get) => ({
  trips: [],
  selectedTrip: null,
  loading: false,
  fetchTrips: async () => {
    set({ loading: true });
    const trips = await tripService.fetchTrips();
    set({ trips, loading: false });
  },
  selectTrip: (trip) => set({ selectedTrip: trip })
});

const useAppStore = create<AppState>()((...a) => ({
  ...createAuthSlice(...a),
  ...createTripsSlice(...a)
}));
```

### 2. Middleware

#### Persist Middleware
```typescript
import { persist } from 'zustand/middleware';

interface SettingsState {
  theme: 'light' | 'dark';
  language: string;
  notifications: boolean;
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (language: string) => void;
  toggleNotifications: () => void;
}

const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      language: 'en',
      notifications: true,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      toggleNotifications: () => set((state) => ({ 
        notifications: !state.notifications 
      }))
    }),
    {
      name: 'app-settings', // localStorage key
      partialize: (state) => ({ 
        theme: state.theme, 
        language: state.language 
      }) // Only persist specific fields
    }
  )
);
```

#### Immer Middleware
```typescript
import { immer } from 'zustand/middleware/immer';

interface TodoState {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  updateTodo: (id: string, updates: Partial<Todo>) => void;
}

const useTodoStore = create<TodoState>()(
  immer((set) => ({
    todos: [],
    addTodo: (text) => set((state) => {
      state.todos.push({
        id: Date.now().toString(),
        text,
        completed: false,
        createdAt: new Date()
      });
    }),
    toggleTodo: (id) => set((state) => {
      const todo = state.todos.find(t => t.id === id);
      if (todo) {
        todo.completed = !todo.completed;
      }
    }),
    updateTodo: (id, updates) => set((state) => {
      const index = state.todos.findIndex(t => t.id === id);
      if (index !== -1) {
        Object.assign(state.todos[index], updates);
      }
    })
  }))
);
```

#### DevTools Middleware
```typescript
import { devtools } from 'zustand/middleware';

const useStore = create<State>()(
  devtools(
    (set) => ({
      // store implementation
    }),
    {
      name: 'app-store', // DevTools instance name
      serialize: true // Enable time-travel debugging
    }
  )
);
```

### 3. Subscriptions and External Updates
```typescript
// Subscribe to store changes outside React
const unsubscribe = useStore.subscribe(
  (state) => state.user,
  (user, previousUser) => {
    console.log('User changed:', { user, previousUser });
  }
);

// Cleanup
unsubscribe();

// Get store state outside React
const currentUser = useStore.getState().user;

// Update store outside React
useStore.setState({ user: newUser });
```

## Real-World Example: Trip Management Store

```typescript
// src/store/tripStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { tripService } from '../services/tripService';
import type { Trip, CreateTripData, UpdateTripData, TripFilters } from '../types/trip';

interface TripState {
  // State
  trips: Trip[];
  selectedTrip: Trip | null;
  loading: boolean;
  error: string | null;
  filters: TripFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };

  // Actions
  fetchTrips: (params?: { filters?: TripFilters; page?: number; limit?: number }) => Promise<void>;
  createTrip: (data: CreateTripData) => Promise<void>;
  updateTrip: (id: string, data: UpdateTripData) => Promise<void>;
  deleteTrip: (id: string) => Promise<void>;
  selectTrip: (trip: Trip | null) => void;
  setFilters: (filters: Partial<TripFilters>) => void;
  clearFilters: () => void;
  setPage: (page: number) => void;
  clearError: () => void;
}

export const useTripStore = create<TripState>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        trips: [],
        selectedTrip: null,
        loading: false,
        error: null,
        filters: {},
        pagination: {
          page: 1,
          limit: 10,
          total: 0
        },

        // Actions
        fetchTrips: async (params = {}) => {
          const { filters = get().filters, page = 1, limit = 10 } = params;
          
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            const response = await tripService.getTrips({
              ...filters,
              page,
              limit
            });

            set((state) => {
              state.trips = response.data;
              state.pagination = {
                page: response.meta.page,
                limit: response.meta.limit,
                total: response.meta.total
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

        createTrip: async (data) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            const newTrip = await tripService.createTrip(data);
            
            set((state) => {
              state.trips.unshift(newTrip);
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to create trip';
              state.loading = false;
            });
            throw error;
          }
        },

        updateTrip: async (id, data) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            const updatedTrip = await tripService.updateTrip(id, data);
            
            set((state) => {
              const index = state.trips.findIndex(trip => trip.id === id);
              if (index !== -1) {
                state.trips[index] = updatedTrip;
              }
              if (state.selectedTrip?.id === id) {
                state.selectedTrip = updatedTrip;
              }
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update trip';
              state.loading = false;
            });
            throw error;
          }
        },

        deleteTrip: async (id) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await tripService.deleteTrip(id);
            
            set((state) => {
              state.trips = state.trips.filter(trip => trip.id !== id);
              if (state.selectedTrip?.id === id) {
                state.selectedTrip = null;
              }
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

        selectTrip: (trip) => set((state) => {
          state.selectedTrip = trip;
        }),

        setFilters: (newFilters) => set((state) => {
          state.filters = { ...state.filters, ...newFilters };
          state.pagination.page = 1; // Reset to first page when filtering
        }),

        clearFilters: () => set((state) => {
          state.filters = {};
          state.pagination.page = 1;
        }),

        setPage: (page) => set((state) => {
          state.pagination.page = page;
        }),

        clearError: () => set((state) => {
          state.error = null;
        })
      })),
      {
        name: 'trip-store',
        partialize: (state) => ({
          filters: state.filters,
          pagination: { ...state.pagination, page: 1 } // Don't persist current page
        })
      }
    ),
    { name: 'TripStore' }
  )
);

// Selectors for better performance
export const useTripSelectors = {
  trips: () => useTripStore((state) => state.trips),
  loading: () => useTripStore((state) => state.loading),
  error: () => useTripStore((state) => state.error),
  selectedTrip: () => useTripStore((state) => state.selectedTrip),
  filters: () => useTripStore((state) => state.filters),
  pagination: () => useTripStore((state) => state.pagination),
  
  // Computed selectors
  activeTripCount: () => useTripStore((state) => 
    state.trips.filter(trip => trip.status === 'in-progress').length
  ),
  completedTripCount: () => useTripStore((state) => 
    state.trips.filter(trip => trip.status === 'completed').length
  ),
  totalRevenue: () => useTripStore((state) => 
    state.trips.reduce((sum, trip) => sum + trip.price, 0)
  )
};
```

## Usage in Components

### 1. Basic Usage
```typescript
const TripList = () => {
  const trips = useTripSelectors.trips();
  const loading = useTripSelectors.loading();
  const fetchTrips = useTripStore((state) => state.fetchTrips);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {trips.map(trip => (
        <TripCard key={trip.id} trip={trip} />
      ))}
    </div>
  );
};
```

### 2. With Filters
```typescript
const TripFilters = () => {
  const filters = useTripSelectors.filters();
  const { setFilters, clearFilters, fetchTrips } = useTripStore();

  const handleFilterChange = (newFilters: Partial<TripFilters>) => {
    setFilters(newFilters);
    fetchTrips({ filters: { ...filters, ...newFilters } });
  };

  return (
    <div>
      <select 
        value={filters.status || ''} 
        onChange={(e) => handleFilterChange({ status: e.target.value })}
      >
        <option value="">All Statuses</option>
        <option value="scheduled">Scheduled</option>
        <option value="in-progress">In Progress</option>
        <option value="completed">Completed</option>
      </select>
      
      <button onClick={clearFilters}>Clear Filters</button>
    </div>
  );
};
```

### 3. Optimistic Updates
```typescript
const TripActions = ({ trip }: { trip: Trip }) => {
  const updateTrip = useTripStore((state) => state.updateTrip);

  const handleStatusChange = async (newStatus: TripStatus) => {
    // Optimistic update
    useTripStore.setState((state) => ({
      trips: state.trips.map(t => 
        t.id === trip.id ? { ...t, status: newStatus } : t
      )
    }));

    try {
      await updateTrip(trip.id, { status: newStatus });
    } catch (error) {
      // Revert on error
      useTripStore.setState((state) => ({
        trips: state.trips.map(t => 
          t.id === trip.id ? { ...t, status: trip.status } : t
        )
      }));
    }
  };

  return (
    <button onClick={() => handleStatusChange('completed')}>
      Mark as Completed
    </button>
  );
};
```

## Best Practices

### 1. Store Organization
- Keep stores focused on specific domains
- Use slices for large applications
- Separate actions from state

### 2. Performance
- Use selectors to subscribe to specific state parts
- Avoid creating objects in selectors
- Use shallow comparison when needed

### 3. Error Handling
- Always handle async errors
- Provide meaningful error messages
- Clear errors when appropriate

### 4. Testing
```typescript
// src/store/__tests__/tripStore.test.ts
import { renderHook, act } from '@testing-library/react';
import { useTripStore } from '../tripStore';

describe('TripStore', () => {
  beforeEach(() => {
    useTripStore.setState({
      trips: [],
      loading: false,
      error: null
    });
  });

  it('should fetch trips', async () => {
    const { result } = renderHook(() => useTripStore());

    await act(async () => {
      await result.current.fetchTrips();
    });

    expect(result.current.trips).toHaveLength(0);
    expect(result.current.loading).toBe(false);
  });
});
```