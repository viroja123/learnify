import { create } from 'zustand';
import { StorageService } from '@/services/storage';

export interface User {
  _id: string;
  avatar: { url: string };
  username: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  setAuth: async (user, token) => {
    await StorageService.setItem('ACCESS_TOKEN', token);
    await StorageService.setItem('USER_DATA', JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
  },

  logout: async () => {
    await StorageService.deleteItem('ACCESS_TOKEN');
    await StorageService.deleteItem('USER_DATA');
    set({ user: null, token: null, isAuthenticated: false });
  },

  hydrate: async () => {
    set({ isLoading: true });
    try {
      const token = await StorageService.getItem('ACCESS_TOKEN');
      const userStr = await StorageService.getItem('USER_DATA');
      if (token && userStr) {
        set({ token, user: JSON.parse(userStr), isAuthenticated: true });
      } else {
        set({ token: null, user: null, isAuthenticated: false });
      }
    } catch(e) {
      console.error('Hydration error', e);
      set({ token: null, user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  }
}));
