import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api';

// Auth API
export const authAPI = {
  register: async (name, email, password) => {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, {
      name,
      email,
      password,
    });
    return response.data;
  },

  login: async (email, password) => {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email,
      password,
    });
    return response.data;
  },
};

// API Keys API
export const apiKeysAPI = {
  generate: async (token, name) => {
    const response = await axios.post(`${API_BASE_URL}/keys/generate`, { name }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  getMyKeys: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/keys/my-keys`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  getActiveKey: async (token) => {
    const response = await axios.get(`${API_BASE_URL}/keys/active`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  deactivateKey: async (token, keyId) => {
    const response = await axios.patch(`${API_BASE_URL}/keys/${keyId}/deactivate`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  deleteKey: async (token, keyId) => {
    const response = await axios.delete(`${API_BASE_URL}/keys/${keyId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
};

// Books API
export const booksAPI = {
  getBooks: async (apiKey, page = 1, limit = 10, filters = {}) => {
    const params = new URLSearchParams({
      page,
      limit,
      ...filters,
    });

    const response = await axios.get(`${API_BASE_URL}/books?${params}`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    return response.data;
  },

  getBookDetail: async (apiKey, id) => {
    const response = await axios.get(`${API_BASE_URL}/books/${id}`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    return response.data;
  },

  searchBooks: async (apiKey, query) => {
    const response = await axios.get(`${API_BASE_URL}/books/search?q=${query}`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    return response.data;
  },
};

// Stats API
export const statsAPI = {
  getStats: async (apiKey) => {
    const response = await axios.get(`${API_BASE_URL}/stats`, {
      headers: {
        'X-API-Key': apiKey,
      },
    });
    return response.data;
  },
};

// Admin Books API
export const adminBooksAPI = {
  getBooks: async (token, page = 1, limit = 10) => {
    const response = await axios.get(`${API_BASE_URL}/admin/books?page=${page}&limit=${limit}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  getBookDetail: async (token, id) => {
    const response = await axios.get(`${API_BASE_URL}/admin/books/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  createBook: async (token, bookData) => {
    const response = await axios.post(`${API_BASE_URL}/admin/books`, bookData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  updateBook: async (token, id, bookData) => {
    const response = await axios.put(`${API_BASE_URL}/admin/books/${id}`, bookData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  deleteBook: async (token, id) => {
    const response = await axios.delete(`${API_BASE_URL}/admin/books/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
};

export default {
  authAPI,
  apiKeysAPI,
  booksAPI,
  statsAPI,
  adminBooksAPI,
};
