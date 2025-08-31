import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Customer API methods
export const customerAPI = {
  // Get all customers with search, filtering, sorting, and pagination
  getAll: (params = {}) => {
    const { page = 1, limit = 10, search = '', sortBy = 'first_name', sortOrder = 'asc' } = params;
    return api.get('/customers', {
      params: { page, limit, search, sortBy, sortOrder }
    });
  },

  // Get single customer by ID
  getById: (id) => api.get(`/customers/${id}`),

  // Create new customer
  create: (customerData) => api.post('/customers', customerData),

  // Update customer
  update: (id, customerData) => api.put(`/customers/${id}`, customerData),

  // Delete customer
  delete: (id) => api.delete(`/customers/${id}`),
};

// Address API methods
export const addressAPI = {
  // Get all addresses for a customer
  getByCustomerId: (customerId) => api.get(`/addresses/customers/${customerId}/addresses`),

  // Add new address for a customer
  create: (customerId, addressData) => api.post(`/addresses/customers/${customerId}/addresses`, addressData),

  // Update address
  update: (addressId, addressData) => api.put(`/addresses/${addressId}`, addressData),

  // Delete address
  delete: (addressId) => api.delete(`/addresses/${addressId}`),
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;
