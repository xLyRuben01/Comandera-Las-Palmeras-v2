import axios from 'axios';

// Detectar automáticamente el entorno basándose en el hostname y protocolo
const getApiUrl = () => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol; // 'http:' o 'https:'

  // Si es localhost, usar el backend local
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000/api';
  }

  // En producción, usar el mismo protocolo y hostname que el frontend
  return `${protocol}//${hostname}/api`;
};

const API_URL = getApiUrl();

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/auth/refresh`, {
            refreshToken,
          });

          const { token, refreshToken: newRefreshToken } = response.data;
          localStorage.setItem('token', token);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
  refresh: (refreshToken) =>
    api.post('/auth/refresh', { refreshToken }),
  register: (username, password, fullName, role) =>
    api.post('/auth/register', { username, password, fullName, role }),
};

// Tables API
export const tablesApi = {
  getAll: () => api.get('/tables'),
  getById: (id) => api.get(`/tables/${id}`),
  create: (data) => api.post('/tables', data),
  update: (id, data) => api.put(`/tables/${id}`, data),
  delete: (id) => api.delete(`/tables/${id}`),
};

// Products API
export const productsApi = {
  getAll: () => api.get('/products'),
  getByCategory: (categoryId) => api.get(`/products/category/${categoryId}`),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  getCategories: () => api.get('/products/categories'),
  createCategory: (data) => api.post('/products/categories', data),
};

// Orders API
export const ordersApi = {
  getAll: () => api.get('/orders'),
  getActive: () => api.get('/orders/active'),
  getByTable: (tableId) => api.get(`/orders/table/${tableId}`),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  update: (id, data) => api.put(`/orders/${id}`, data),
  addItem: (orderId, data) => api.post(`/orders/${orderId}/items`, data),
  updateItem: (orderId, itemId, data) =>
    api.put(`/orders/${orderId}/items/${itemId}`, data),
  removeItem: (orderId, itemId) =>
    api.delete(`/orders/${orderId}/items/${itemId}`),
  delete: (id) => api.delete(`/orders/${id}`),
};

// Tickets API
export const ticketsApi = {
  getAll: () => api.get('/tickets'),
  getById: (id) => api.get(`/tickets/${id}`),
  getByOrderId: (orderId) => api.get(`/tickets/order/${orderId}`),
  create: (ticketData) => api.post('/tickets', ticketData),
  markPrinted: (id) => api.post(`/tickets/${id}/print`),
};

// Stats API
export const statsApi = {
  getDaily: () => api.get('/stats/daily'),
  getHistory: (params) => api.get('/stats/history', { params }),
};

// Users API
export const usersApi = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export default api;
