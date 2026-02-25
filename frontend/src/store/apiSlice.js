import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '../config/api';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Tests', 'Packages', 'Offers', 'Products', 'Bookings', 'Users', 'Reports', 'Labs', 'Notifications'],
  endpoints: (builder) => ({
    // Diagnostic Tests - maps to /tests
    getTests: builder.query({
      query: (params = {}) => ({
        url: '/tests',
        params: { limit: 10, ...params },
      }),
      providesTags: ['Tests'],
    }),

    getTestById: builder.query({
      query: (id) => `/tests/${id}`,
      providesTags: (result, error, id) => [{ type: 'Tests', id }],
    }),

    // Health Packages - maps to /packages
    getPackages: builder.query({
      query: (params = {}) => ({
        url: '/packages',
        params: { limit: 10, ...params },
      }),
      providesTags: ['Packages'],
    }),

    // Special Offers - popular packages
    getOffers: builder.query({
      query: (params = {}) => ({
        url: '/packages/popular',
        params,
      }),
      providesTags: ['Offers'],
    }),

    // Products - maps to /products
    getAllProducts: builder.query({
      query: (params = {}) => ({
        url: '/products',
        params,
      }),
      providesTags: ['Products'],
    }),

    createProduct: builder.mutation({
      query: (product) => ({
        url: '/products',
        method: 'POST',
        body: product,
      }),
      invalidatesTags: ['Products'],
    }),

    updateProduct: builder.mutation({
      query: ({ id, ...product }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body: product,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Products' },
        { type: 'Tests', id },
        { type: 'Packages', id },
        { type: 'Offers', id },
      ],
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Products', 'Tests', 'Packages', 'Offers'],
    }),

    // Bookings - maps to /bookings
    getBookings: builder.query({
      query: (params = {}) => ({
        url: '/bookings/my-bookings',
        params,
      }),
      providesTags: ['Bookings'],
    }),

    getBookingById: builder.query({
      query: (id) => `/bookings/${id}`,
      providesTags: (result, error, id) => [{ type: 'Bookings', id }],
    }),

    createBooking: builder.mutation({
      query: (booking) => ({
        url: '/bookings',
        method: 'POST',
        body: booking,
      }),
      invalidatesTags: ['Bookings'],
    }),

    updateBooking: builder.mutation({
      query: ({ id, ...booking }) => ({
        url: `/bookings/${id}`,
        method: 'PUT',
        body: booking,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Bookings', id }],
    }),

    // Admin Users
    getUsers: builder.query({
      query: (params = {}) => ({
        url: '/admin/users',
        params,
      }),
      providesTags: ['Users'],
    }),

    getUserById: builder.query({
      query: (id) => `/admin/users/${id}`,
      providesTags: (result, error, id) => [{ type: 'Users', id }],
    }),

    updateUser: builder.mutation({
      query: ({ id, ...user }) => ({
        url: `/admin/users/${id}`,
        method: 'PUT',
        body: user,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Users', id }],
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/admin/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Users'],
    }),

    // Reports
    getReports: builder.query({
      query: (params = {}) => ({
        url: '/reports',
        params,
      }),
      providesTags: ['Reports'],
    }),

    getReportById: builder.query({
      query: (id) => `/reports/${id}`,
      providesTags: (result, error, id) => [{ type: 'Reports', id }],
    }),

    downloadReport: builder.query({
      query: (id) => ({
        url: `/reports/${id}/download`,
        responseHandler: (response) => response.blob(),
      }),
      providesTags: (result, error, id) => [{ type: 'Reports', id }],
    }),

    // Labs
    getLabs: builder.query({
      query: (params = {}) => ({
        url: '/labs',
        params,
      }),
      providesTags: ['Labs'],
    }),

    createLab: builder.mutation({
      query: (lab) => ({
        url: '/labs',
        method: 'POST',
        body: lab,
      }),
      invalidatesTags: ['Labs'],
    }),

    updateLab: builder.mutation({
      query: ({ id, ...lab }) => ({
        url: `/labs/${id}`,
        method: 'PUT',
        body: lab,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Labs', id }],
    }),

    deleteLab: builder.mutation({
      query: (id) => ({
        url: `/labs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Labs'],
    }),

    // Notifications
    getNotifications: builder.query({
      query: (params = {}) => ({
        url: '/notifications',
        params,
      }),
      providesTags: ['Notifications'],
    }),

    createNotification: builder.mutation({
      query: (notification) => ({
        url: '/notifications',
        method: 'POST',
        body: notification,
      }),
      invalidatesTags: ['Notifications'],
    }),

    markNotificationAsRead: builder.mutation({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'Notifications', id },
      ],
    }),
  }),
});

export const {
  useGetTestsQuery,
  useGetTestByIdQuery,
  useGetPackagesQuery,
  useGetOffersQuery,
  useGetAllProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetBookingsQuery,
  useGetBookingByIdQuery,
  useCreateBookingMutation,
  useUpdateBookingMutation,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetReportsQuery,
  useGetReportByIdQuery,
  useDownloadReportQuery,
  useGetLabsQuery,
  useCreateLabMutation,
  useUpdateLabMutation,
  useDeleteLabMutation,
  useGetNotificationsQuery,
  useCreateNotificationMutation,
  useMarkNotificationAsReadMutation,
} = apiSlice;
