import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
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
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  logout: () => api.post('/auth/logout'),
};

// Tests services
export const testsAPI = {
  getAll: (params) => api.get('/tests', { params }),
  getById: (id) => api.get(`/tests/${id}`),
  search: (query) => api.get('/tests/search', { params: { q: query } }),
  getByCategory: (category) => api.get(`/tests/category/${category}`),
  getCategories: () => api.get('/tests/categories'),
  create: (testData) => api.post('/tests', testData),
  update: (id, testData) => api.put(`/tests/${id}`, testData),
  delete: (id) => api.delete(`/tests/${id}`),
};

// Packages services
export const packagesAPI = {
  getAll: (params) => api.get('/packages', { params }),
  getById: (id) => api.get(`/packages/${id}`),
  getPopular: () => api.get('/packages/popular'),
  search: (query) => api.get('/packages/search', { params: { q: query } }),
  create: (packageData) => api.post('/packages', packageData),
  update: (id, packageData) => api.put(`/packages/${id}`, packageData),
  delete: (id) => api.delete(`/packages/${id}`),
};

// Labs services
export const labsAPI = {
  getAll: (params) => api.get('/labs', { params }),
  getById: (id) => api.get(`/labs/${id}`),
  search: (params) => api.get('/labs/search', { params }),
  create: (labData) => api.post('/labs', labData),
  update: (id, labData) => api.put(`/labs/${id}`, labData),
  delete: (id) => api.delete(`/labs/${id}`),
  verify: (id) => api.put(`/labs/${id}/verify`),
};

// Bookings services
export const bookingsAPI = {
  createTestBooking: (bookingData) => api.post('/bookings/test', bookingData),
  createPackageBooking: (bookingData) => api.post('/bookings/package', bookingData),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  update: (id, bookingData) => api.put(`/bookings/${id}`, bookingData),
  cancel: (id) => api.delete(`/bookings/${id}`),
  uploadPrescription: (id, formData) => api.post(`/bookings/${id}/prescription`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAvailableTests: () => api.get('/bookings/tests/available'),
  getAvailablePackages: () => api.get('/bookings/packages/available'),
  getStats: () => api.get('/bookings/stats/summary'),
  getAll: (params) => api.get('/bookings/admin/all', { params }),
  updateStatus: (id, statusData) => api.patch(`/bookings/admin/${id}/status`, statusData),
};

// Reports services
export const reportsAPI = {
  getMyReports: () => api.get('/reports/my'),
  getById: (id) => api.get(`/reports/${id}`),
  download: (id) => api.get(`/reports/${id}/download`, { responseType: 'blob' }),
};

// Payments services
export const paymentsAPI = {
  getMyPayments: () => api.get('/payments/my'),
  getById: (id) => api.get(`/payments/${id}`),
  process: (paymentData) => api.post('/payments/process', paymentData),
};

// Notifications services
export const notificationsAPI = {
  getMyNotifications: () => api.get('/notifications/my'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
