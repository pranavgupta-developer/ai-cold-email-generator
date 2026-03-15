import { create } from 'zustand';
import axiosInstance, { clearAccessToken, setAccessToken } from '../lib/axios.js';

export const useAuthStore = create((set) => ({
  user: null,
  isLoading: true, // true while checking session
  isAuthenticated: false,

  rehydrate: async () => {
    try {
      const { data } = await axiosInstance.post('/auth/refresh');
      setAccessToken(data.accessToken);

      const me = await axiosInstance.get('/auth/me');
      set({ user: me.data.user, isAuthenticated: true, isLoading: false });
    } catch {
      // No valid session
      clearAccessToken();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  register: async ({ name, email, password }) => {
    const { data } = await axiosInstance.post('/auth/register', { name, email, password });
    setAccessToken(data.accessToken);
    set({ user: data.user, isAuthenticated: true });
    return data.user;
  },

  login: async ({ email, password }) => {
    const { data } = await axiosInstance.post('/auth/login', { email, password });
    setAccessToken(data.accessToken);
    set({ user: data.user, isAuthenticated: true });
    return data.user;
  },

  logout: async () => {
    try {
      await axiosInstance.post('/auth/logout');
    } catch {
      // Swallow errors — clear local state anyway
    } finally {
      clearAccessToken();
      set({ user: null, isAuthenticated: false });
    }
  },

  updateUser: (updatedUser) => {
    set({ user: updatedUser });
  },
}));
