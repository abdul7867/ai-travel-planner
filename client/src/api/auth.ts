import api from './client';
import type { User, AuthResponse } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<{ user: User }> => {
    const { data } = await api.post<AuthResponse>('/auth/login', payload);
    // WHY: Token is now set as httpOnly cookie by the server
    // WHY: We only get the user object back (no token in response body)
    return data.data;
  },

  register: async (payload: RegisterPayload): Promise<{ user: User }> => {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    // WHY: Token is now set as httpOnly cookie by the server
    return data.data;
  },

  // WHY: Logout must be a server call because only the server can clear httpOnly cookies
  // WHY: JavaScript cannot access httpOnly cookies — that's the whole point!
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get<{ success: boolean; data: User }>('/auth/me');
    return data.data;
  },
};
