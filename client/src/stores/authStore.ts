import { create } from 'zustand';
import type { User } from '@/types';
import { authApi } from '@/api/auth';
import type { LoginPayload, RegisterPayload } from '@/api/auth';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

// WHY: No more `persist` middleware needed!
// WHY: The token is stored in an httpOnly cookie by the server
// WHY: JavaScript CANNOT read httpOnly cookies — that's the security benefit
// WHY: The browser automatically sends the cookie with every request
export const useAuthStore = create<AuthState>()(
  (set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    login: async (payload: LoginPayload) => {
      set({ isLoading: true, error: null });
      try {
        const { user } = await authApi.login(payload);
        // WHY: No localStorage.setItem('token') needed
        // WHY: The server sets the httpOnly cookie automatically
        set({ user, isAuthenticated: true, isLoading: false });
      } catch (error: any) {
        set({
          isLoading: false,
          error: error.response?.data?.message || 'Failed to login'
        });
        throw error;
      }
    },

    register: async (payload: RegisterPayload) => {
      set({ isLoading: true, error: null });
      try {
        const { user } = await authApi.register(payload);
        // WHY: No localStorage.setItem('token') needed
        // WHY: The server sets the httpOnly cookie automatically
        set({ user, isAuthenticated: true, isLoading: false });
      } catch (error: any) {
        set({
          isLoading: false,
          error: error.response?.data?.message || 'Failed to register'
        });
        throw error;
      }
    },

    // WHY: Logout must call the server to clear the httpOnly cookie
    // WHY: JS cannot clear httpOnly cookies — only the server can
    logout: async () => {
      try {
        await authApi.logout();
      } catch {
        // WHY: Even if the API call fails, clear local state
      }
      set({ user: null, isAuthenticated: false });
    },

    checkAuth: async () => {
      // WHY: No localStorage.getItem('token') check needed
      // WHY: Just call /auth/me — the browser sends the cookie automatically
      // WHY: If the cookie is valid, we get the user back
      // WHY: If the cookie is missing/expired, we get a 401

      set({ isLoading: true });
      try {
        const user = await authApi.getMe();
        set({ user, isAuthenticated: true, isLoading: false });
      } catch {
        // WHY: No localStorage.removeItem needed
        // WHY: Cookie doesn't exist or is expired — just update state
        set({ isAuthenticated: false, user: null, isLoading: false });
      }
    },

    clearError: () => set({ error: null }),
  })
);
