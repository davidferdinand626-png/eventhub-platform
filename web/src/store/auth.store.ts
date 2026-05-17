import { create } from 'zustand';

interface AuthState {
  user: any | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: any, token: string) => void;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  setAuth: (user, token) => {
    localStorage.setItem('zenvy_token', token);
    localStorage.setItem('zenvy_user', JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('zenvy_token');
    localStorage.removeItem('zenvy_user');
    set({ user: null, token: null, isAuthenticated: false });
  },
  checkAuth: () => {
    const token = localStorage.getItem('zenvy_token');
    const userRaw = localStorage.getItem('zenvy_user');
    if (token) {
      const user = userRaw ? JSON.parse(userRaw) : { name: 'Guest' };
      set({ token, user, isAuthenticated: true });
    }
  },
}));
