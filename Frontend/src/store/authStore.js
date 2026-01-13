import { create } from 'zustand';
import { apiKeysAPI } from '../api/apiClient';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  apiKey: localStorage.getItem('apiKey') || null,

  setAuth: (user, token, apiKey) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    if (apiKey) localStorage.setItem('apiKey', apiKey);
    set({ user, token, apiKey });
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  setToken: (token) => {
    localStorage.setItem('token', token);
    set({ token });
  },

  setApiKey: (apiKey) => {
    localStorage.setItem('apiKey', apiKey);
    set({ apiKey });
  },

  loadActiveApiKey: async (token) => {
    try {
      const response = await apiKeysAPI.getActiveKey(token);
      if (response.success && response.data?.api_key) {
        const apiKey = response.data.api_key;
        localStorage.setItem('apiKey', apiKey);
        set({ apiKey });
        return apiKey;
      }
    } catch (err) {
      console.error('Failed to load active API key:', err);
    }
    return null;
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('apiKey');
    set({ user: null, token: null, apiKey: null });
  },

  isAuthenticated: () => {
    const state = useAuthStore.getState();
    return state.token !== null;
  },

  hasApiKey: () => {
    const state = useAuthStore.getState();
    return state.apiKey !== null;
  },

  isAdmin: () => {
    const state = useAuthStore.getState();
    return state.user && (state.user.is_admin === true || state.user.is_admin === 1);
  },
}));

