import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { bookingsAPI } from '../../services/api';

// Async thunks
export const createTestBooking = createAsyncThunk(
  'bookings/createTestBooking',
  async (bookingData, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.createTestBooking(bookingData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create test booking');
    }
  }
);

export const createPackageBooking = createAsyncThunk(
  'bookings/createPackageBooking',
  async (bookingData, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.createPackageBooking(bookingData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create package booking');
    }
  }
);

export const fetchMyBookings = createAsyncThunk(
  'bookings/fetchMyBookings',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.getMyBookings(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch bookings');
    }
  }
);

export const fetchBookingById = createAsyncThunk(
  'bookings/fetchBookingById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch booking');
    }
  }
);

export const updateBooking = createAsyncThunk(
  'bookings/updateBooking',
  async ({ id, bookingData }, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.update(id, bookingData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update booking');
    }
  }
);

export const cancelBooking = createAsyncThunk(
  'bookings/cancelBooking',
  async (id, { rejectWithValue }) => {
    try {
      await bookingsAPI.cancel(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to cancel booking');
    }
  }
);

export const uploadPrescription = createAsyncThunk(
  'bookings/uploadPrescription',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.uploadPrescription(id, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to upload prescription');
    }
  }
);

export const fetchAvailableTests = createAsyncThunk(
  'bookings/fetchAvailableTests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.getAvailableTests();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch available tests');
    }
  }
);

export const fetchAvailablePackages = createAsyncThunk(
  'bookings/fetchAvailablePackages',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.getAvailablePackages();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch available packages');
    }
  }
);

export const fetchBookingStats = createAsyncThunk(
  'bookings/fetchBookingStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.getStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch booking stats');
    }
  }
);

// Initial state
const initialState = {
  bookings: [],
  currentBooking: null,
  availableTests: [],
  availablePackages: [],
  bookingStats: null,
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  },
  filters: {
    status: '',
    dateFrom: '',
    dateTo: '',
    page: 1,
    limit: 10,
  },
};

// Slice
const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Test Booking
      .addCase(createTestBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTestBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings.unshift(action.payload.data);
      })
      .addCase(createTestBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Package Booking
      .addCase(createPackageBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPackageBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings.unshift(action.payload.data);
      })
      .addCase(createPackageBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch My Bookings
      .addCase(fetchMyBookings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings = action.payload.data;
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.pages,
          totalItems: action.payload.total,
          itemsPerPage: action.payload.data.length,
        };
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Booking by ID
      .addCase(fetchBookingById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBookingById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentBooking = action.payload.data;
      })
      .addCase(fetchBookingById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update Booking
      .addCase(updateBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.bookings.findIndex(booking => booking._id === action.payload.data._id);
        if (index !== -1) {
          state.bookings[index] = action.payload.data;
        }
        if (state.currentBooking?._id === action.payload.data._id) {
          state.currentBooking = action.payload.data;
        }
      })
      .addCase(updateBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Cancel Booking
      .addCase(cancelBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.bookings.findIndex(booking => booking._id === action.payload);
        if (index !== -1) {
          state.bookings[index].bookingStatus = 'cancelled';
        }
        if (state.currentBooking?._id === action.payload) {
          state.currentBooking.bookingStatus = 'cancelled';
        }
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Upload Prescription
      .addCase(uploadPrescription.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadPrescription.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.bookings.findIndex(booking => booking._id === action.payload.data._id);
        if (index !== -1) {
          state.bookings[index] = action.payload.data;
        }
        if (state.currentBooking?._id === action.payload.data._id) {
          state.currentBooking = action.payload.data;
        }
      })
      .addCase(uploadPrescription.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Available Tests
      .addCase(fetchAvailableTests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAvailableTests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.availableTests = action.payload.data;
      })
      .addCase(fetchAvailableTests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Available Packages
      .addCase(fetchAvailablePackages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAvailablePackages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.availablePackages = action.payload.data;
      })
      .addCase(fetchAvailablePackages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Booking Stats
      .addCase(fetchBookingStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBookingStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookingStats = action.payload;
      })
      .addCase(fetchBookingStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setFilters, clearCurrentBooking, resetFilters } = bookingsSlice.actions;
export default bookingsSlice.reducer;
