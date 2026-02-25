import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: attach Bearer token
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

// Response Interceptor: handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ─────────────────────────────────────────────────────────────────

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  changePassword: (data) => api.put('/auth/change-password', data),
  logout: () => api.post('/auth/logout'),
};

// ─── Tests API ────────────────────────────────────────────────────────────────

export const testsAPI = {
  getAll: (params) => api.get('/tests', { params }),
  getById: (id) => api.get(`/tests/${id}`),
  search: (query) => api.get('/tests/search', { params: { q: query } }),
  getByCategory: (category) =>
    api.get('/tests', { params: { category } }),
  getCategories: () => api.get('/tests/categories'),
  getTypes: () => api.get('/tests/types'),
  create: (testData) => api.post('/tests', testData),
  update: (id, testData) => api.put(`/tests/${id}`, testData),
  delete: (id) => api.delete(`/tests/${id}`),
};

// ─── Products API ─────────────────────────────────────────────────────────────

export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (productData) => api.post('/products', productData),
  update: (id, productData) => api.put(`/products/${id}`, productData),
  delete: (id) => api.delete(`/products/${id}`),
};

// ─── Packages API ─────────────────────────────────────────────────────────────

export const packagesAPI = {
  getAll: (params) => api.get('/packages', { params }),
  getById: (id) => api.get(`/packages/${id}`),
  getPopular: () => api.get('/packages/popular'),
  search: (query) => api.get('/packages', { params: { search: query } }),
  getCategories: () => api.get('/packages/categories'),
  create: (packageData) => api.post('/packages', packageData),
  update: (id, packageData) => api.put(`/packages/${id}`, packageData),
  delete: (id) => api.delete(`/packages/${id}`),
};

// ─── Labs API ─────────────────────────────────────────────────────────────────

export const labsAPI = {
  getAll: (params) => api.get('/labs', { params }),
  getById: (id) => api.get(`/labs/${id}`),
  search: (params) => api.get('/labs', { params }),
  getSpecialties: () => api.get('/labs/specialties'),
  getCities: () => api.get('/labs/cities'),
  addReview: (id, reviewData) => api.post(`/labs/${id}/reviews`, reviewData),
  create: (labData) => api.post('/labs', labData),
  update: (id, labData) => api.put(`/labs/${id}`, labData),
  delete: (id) => api.delete(`/labs/${id}`),
};

// ─── Bookings API ─────────────────────────────────────────────────────────────

export const bookingsAPI = {
  create: (bookingData) => api.post('/bookings', bookingData),
  createTestBooking: (bookingData) =>
    api.post('/bookings', { ...bookingData, testType: 'individual' }),
  createPackageBooking: (bookingData) =>
    api.post('/bookings', { ...bookingData, testType: 'package' }),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
  uploadPrescription: (id, formData) =>
    api.patch(`/bookings/${id}/prescription`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAvailableTests: () => api.get('/bookings/tests/available'),
  getAvailablePackages: () => api.get('/bookings/packages/available'),
  getStats: () => api.get('/bookings/stats/summary'),
  getAll: (params) => api.get('/bookings/admin/all', { params }),
  updateStatus: (id, statusData) =>
    api.patch(`/bookings/admin/${id}/status`, statusData),
};

// ─── Reports API ──────────────────────────────────────────────────────────────

export const reportsAPI = {
  getMyReports: () => api.get('/reports'),
  getById: (id) => api.get(`/reports/${id}`),
  download: (id) =>
    api.get(`/reports/${id}/download`, { responseType: 'blob' }),
};

// ─── Payments API ─────────────────────────────────────────────────────────────

export const paymentsAPI = {
  getMyPayments: () => api.get('/payments'),
  getStats: () => api.get('/payments/stats'),
  getById: (id) => api.get(`/payments/${id}`),
  create: (paymentData) => api.post('/payments', paymentData),
};

// ─── Notifications API ────────────────────────────────────────────────────────

export const notificationsAPI = {
  getMyNotifications: () => api.get('/notifications'),
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (data) => api.put('/notifications/preferences', data),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// ─── Collection (Sample Collection) API ───────────────────────────────────────

export const collectionAPI = {
  getAll: () => api.get('/collection'),
  getById: (id) => api.get(`/collection/${id}`),
  create: (data) => api.post('/collection', data),
  addFeedback: (id, feedback) =>
    api.post(`/collection/${id}/feedback`, feedback),
  reschedule: (id, data) =>
    api.patch(`/collection/${id}/reschedule`, data),
};

// ─── Categories API ───────────────────────────────────────────────────────────

export const categoriesAPI = {
  getAll: () => api.get('/categories'),
};

// ─── Admin API ────────────────────────────────────────────────────────────────

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserStats: () => api.get('/admin/users/stats'),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getUserBookings: (userId) =>
    api.get(`/admin/users/${userId}/bookings`),
  getBookings: (params) => api.get('/admin/bookings', { params }),
  getBookingStats: () => api.get('/admin/bookings/stats'),
  updateBookingStatus: (id, data) =>
    api.patch(`/admin/bookings/${id}/status`, data),
};

// ─── Seed API ─────────────────────────────────────────────────────────────────

export const seedAPI = {
  seedDatabase: () => api.post('/seed/database'),
};

// ─── Health Check ─────────────────────────────────────────────────────────────

export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
