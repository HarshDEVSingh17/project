import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { packagesAPI } from '../../services/api';
import { fetchTests } from './testsSlice';

// Async thunks
export const fetchPackages = createAsyncThunk(
  'packages/fetchPackages',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await packagesAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch packages');
    }
  }
);

export const fetchPackageById = createAsyncThunk(
  'packages/fetchPackageById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await packagesAPI.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch package');
    }
  }
);

export const fetchPopularPackages = createAsyncThunk(
  'packages/fetchPopularPackages',
  async (_, { rejectWithValue }) => {
    try {
      const response = await packagesAPI.getPopular();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch popular packages');
    }
  }
);

export const searchPackages = createAsyncThunk(
  'packages/searchPackages',
  async (query, { rejectWithValue }) => {
    try {
      const response = await packagesAPI.search(query);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to search packages');
    }
  }
);

export const createPackage = createAsyncThunk(
  'packages/createPackage',
  async (packageData, { rejectWithValue }) => {
    try {
      const response = await packagesAPI.create(packageData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create package');
    }
  }
);

export const updatePackage = createAsyncThunk(
  'packages/updatePackage',
  async ({ id, packageData }, { rejectWithValue }) => {
    try {
      const response = await packagesAPI.update(id, packageData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update package');
    }
  }
);

export const deletePackage = createAsyncThunk(
  'packages/deletePackage',
  async (id, { rejectWithValue }) => {
    try {
      await packagesAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete package');
    }
  }
);

// Initial state
const initialState = {
  packages: [],
  popularPackages: [],
  currentPackage: null,
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  },
  filters: {
    category: '',
    search: '',
    suitableFor: '',
    page: 1,
    limit: 10,
  },
};

// Slice
const packagesSlice = createSlice({
  name: 'packages',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentPackage: (state) => {
      state.currentPackage = null;
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Packages
      .addCase(fetchPackages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPackages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.packages = action.payload.data;
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.pages,
          totalItems: action.payload.total,
          itemsPerPage: action.payload.data.length,
        };
      })
      .addCase(fetchPackages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Package by ID
      .addCase(fetchPackageById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPackageById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPackage = action.payload.data;
      })
      .addCase(fetchPackageById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Popular Packages
      .addCase(fetchPopularPackages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPopularPackages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.popularPackages = action.payload.data;
      })
      .addCase(fetchPopularPackages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Search Packages
      .addCase(searchPackages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchPackages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.packages = action.payload.data;
      })
      .addCase(searchPackages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Package
      .addCase(createPackage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPackage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.packages.push(action.payload.data);
      })
      .addCase(createPackage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update Package
      .addCase(updatePackage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePackage.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.packages.findIndex(pkg => pkg._id === action.payload.data._id);
        if (index !== -1) {
          state.packages[index] = action.payload.data;
        }
        if (state.currentPackage?._id === action.payload.data._id) {
          state.currentPackage = action.payload.data;
        }
      })
      .addCase(updatePackage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete Package
      .addCase(deletePackage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deletePackage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.packages = state.packages.filter(pkg => pkg._id !== action.payload);
        if (state.currentPackage?._id === action.payload) {
          state.currentPackage = null;
        }
      })
      .addCase(deletePackage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setFilters, clearCurrentPackage, resetFilters } = packagesSlice.actions;
export { fetchTests } from './testsSlice';
export default packagesSlice.reducer;
