import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'driver';
  avatar?: string;
  phone?: string;
  createdAt: Date;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: 'admin' | 'manager' | 'driver';
  companyName?: string;
}

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

// Mock users for demo
const mockUsers: Array<User & { password: string }> = [
  {
    id: '1',
    email: 'admin@trucktracer.com',
    password: 'admin123',
    name: 'Ahmed Mohammed',
    role: 'admin',
    phone: '+966501234567',
    createdAt: new Date(),
  },
  {
    id: '2',
    email: 'manager@trucktracer.com',
    password: 'manager123',
    name: 'Fatima Ahmed',
    role: 'manager',
    phone: '+966507654321',
    createdAt: new Date(),
  },
  {
    id: '3',
    email: 'driver@trucktracer.com',
    password: 'driver123',
    name: 'Mohammed Ali',
    role: 'driver',
    phone: '+966509876543',
    createdAt: new Date(),
  },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        ...initialState,

        login: async (email: string, password: string) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await delay(1000); // Simulate API call

            const user = mockUsers.find(u => u.email === email && u.password === password);
            
            if (!user) {
              throw new Error('Invalid email or password');
            }

            const { password: _, ...userWithoutPassword } = user;

            set((state) => {
              state.user = userWithoutPassword;
              state.isAuthenticated = true;
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Login failed';
              state.loading = false;
            });
            throw error;
          }
        },

        register: async (data: RegisterData) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await delay(1000); // Simulate API call

            // Check if user already exists
            const existingUser = mockUsers.find(u => u.email === data.email);
            if (existingUser) {
              throw new Error('Email already exists');
            }

            const newUser: User = {
              id: Date.now().toString(),
              email: data.email,
              name: data.name,
              role: data.role || 'driver',
              phone: data.phone,
              createdAt: new Date(),
            };

            // Add to mock users (in real app, this would be an API call)
            mockUsers.push({ ...newUser, password: data.password });

            set((state) => {
              state.user = newUser;
              state.isAuthenticated = true;
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Registration failed';
              state.loading = false;
            });
            throw error;
          }
        },

        logout: () => {
          set((state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.error = null;
          });
        },

        clearError: () => {
          set((state) => {
            state.error = null;
          });
        },

        updateProfile: async (data: Partial<User>) => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            await delay(500); // Simulate API call

            set((state) => {
              if (state.user) {
                state.user = { ...state.user, ...data };
              }
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Profile update failed';
              state.loading = false;
            });
            throw error;
          }
        },
      })),
      {
        name: 'auth-store',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    { name: 'AuthStore' }
  )
);

// Individual selector hooks
export const useUser = () => useAuthStore((state) => state.user);
export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated);
export const useAuthLoading = () => useAuthStore((state) => state.loading);
export const useAuthError = () => useAuthStore((state) => state.error);
export const useIsAdmin = () => useAuthStore((state) => state.user?.role === 'admin');
export const useIsManager = () => useAuthStore((state) => state.user?.role === 'manager');
export const useIsDriver = () => useAuthStore((state) => state.user?.role === 'driver');

// Selector hooks object for backward compatibility
export const useAuthSelectors = {
  user: useUser,
  isAuthenticated: useIsAuthenticated,
  loading: useAuthLoading,
  error: useAuthError,
  isAdmin: useIsAdmin,
  isManager: useIsManager,
  isDriver: useIsDriver,
};

// Actions hook
export const useAuthActions = () => {
  const store = useAuthStore();
  return {
    login: store.login,
    register: store.register,
    logout: store.logout,
    clearError: store.clearError,
    updateProfile: store.updateProfile,
  };
};