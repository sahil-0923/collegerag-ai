import { create } from 'zustand';
import { authService } from '../services/authService';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isAdmin: false,
  isLoading: true,
  error: null,

  initAuth: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('collegerag_token');
      const userStr = localStorage.getItem('collegerag_user');
      
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          set({
            token,
            user,
            isAuthenticated: true,
            isAdmin: user.role === 'admin',
            isLoading: false
          });
          return;
        } catch (e) {
          localStorage.removeItem('collegerag_token');
          localStorage.removeItem('collegerag_user');
        }
      }
      set({ token: null, user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.login(email, password);
      const { token, user } = data.data;

      if (typeof window !== 'undefined') {
        localStorage.setItem('collegerag_token', token);
        localStorage.setItem('collegerag_user', JSON.stringify(user));
      }

      set({
        token,
        user,
        isAuthenticated: true,
        isAdmin: user.role === 'admin',
        isLoading: false,
        error: null
      });

      return user;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  register: async ({ name, email, password, role, department }) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.register({ name, email, password, role, department });
      const { token, user } = data.data;

      if (typeof window !== 'undefined') {
        localStorage.setItem('collegerag_token', token);
        localStorage.setItem('collegerag_user', JSON.stringify(user));
      }

      set({
        token,
        user,
        isAuthenticated: true,
        isAdmin: user.role === 'admin',
        isLoading: false,
        error: null
      });

      return user;
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch (e) {
      // ignore
    }

    if (typeof window !== 'undefined') {
      localStorage.removeItem('collegerag_token');
      localStorage.removeItem('collegerag_user');
    }

    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      isLoading: false,
      error: null
    });
  }
}));
