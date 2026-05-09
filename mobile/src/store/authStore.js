import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user }),

  login: async (token, user) => {
    await SecureStore.setItemAsync('zenvy_token', token);
    set({ token, user, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('zenvy_token');
    set({ token: null, user: null, isAuthenticated: false });
  },

  updateUser: (updates) =>
    set((state) => ({ user: state.user ? { ...state.user, ...updates } : null })),

  hydrate: async () => {
    try {
      const token = await SecureStore.getItemAsync('zenvy_token');
      if (token) {
        set({ token, isAuthenticated: true });
      }
    } catch {
      // no-op
    } finally {
      set({ isLoading: false });
    }
  },
}));
