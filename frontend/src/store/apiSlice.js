import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Tests', 'Packages', 'Offers', 'Products', 'Orders', 'Bookings', 'Users', 'Reports', 'Labs', 'Notifications'],
  endpoints: (builder) => ({
    // Diagnostic Tests
    getTests: builder.query({
      query: (params = {}) => ({
        url: '/products',
        params: {
          tags: 'blood test,cholesterol,thyroid,diabetes,liver,kidney,vitamin,iron',
          ...params
        }
      }),
      providesTags: ['Tests'],
    }),
    
    getTestById: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'Tests', id }],
    }),

    // Health Packages
    getPackages: builder.query({
      query: (params = {}) => ({
        url: '/products',
        params: {
          tags: 'health checkup,comprehensive,senior,women',
          ...params
        }
      }),
      providesTags: ['Packages'],
    }),

    // Special Offers
    getOffers: builder.query({
      query: (params = {}) => ({
        url: '/products',
        params: {
          tags: 'full body,diabetic care,heart',
          featured: true,
          ...params
        }
      }),
      providesTags: ['Offers'],
    }),

    // All Products (for admin)
    getAllProducts: builder.query({
      query: (params = {}) => ({
        url: '/products',
        params
      }),
      providesTags: ['Products'],
    }),

    // Admin CRUD operations
    createProduct: builder.mutation({
      query: (product) => ({
        url: '/products',
        method: 'POST',
        body: product,
      }),
      invalidatesTags: ['Products', 'Tests', 'Packages', 'Offers'],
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
        { type: 'Offers', id }
      ],
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Products', 'Tests', 'Packages', 'Offers'],
    }),

    // Orders
    getOrders: builder.query({
      query: (params = {}) => ({
        url: '/orders',
        params,
      }),
      providesTags: ['Orders'],
    }),

    getOrderById: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Orders', id }],
    }),

    createOrder: builder.mutation({
      query: (order) => ({
        url: '/orders',
        method: 'POST',
        body: order,
      }),
      invalidatesTags: ['Orders'],
    }),

    updateOrder: builder.mutation({
      query: ({ id, ...order }) => ({
        url: `/orders/${id}`,
        method: 'PUT',
        body: order,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Orders', id }],
    }),

    // Bookings
    getBookings: builder.query({
      query: (params = {}) => ({
        url: '/bookings',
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

    // Users (Admin only)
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
        method: 'PUT',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Notifications', id }],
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
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useUpdateOrderMutation,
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
