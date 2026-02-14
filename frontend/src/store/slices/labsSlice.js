import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { labsAPI } from '../../services/api';

// Async thunks
export const fetchLabs = createAsyncThunk(
  'labs/fetchLabs',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await labsAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch labs');
    }
  }
);

export const fetchLabById = createAsyncThunk(
  'labs/fetchLabById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await labsAPI.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch lab');
    }
  }
);

export const searchLabs = createAsyncThunk(
  'labs/searchLabs',
  async (params, { rejectWithValue }) => {
    try {
      const response = await labsAPI.search(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to search labs');
    }
  }
);

export const createLab = createAsyncThunk(
  'labs/createLab',
  async (labData, { rejectWithValue }) => {
    try {
      const response = await labsAPI.create(labData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create lab');
    }
  }
);

export const updateLab = createAsyncThunk(
  'labs/updateLab',
  async ({ id, labData }, { rejectWithValue }) => {
    try {
      const response = await labsAPI.update(id, labData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update lab');
    }
  }
);

export const deleteLab = createAsyncThunk(
  'labs/deleteLab',
  async (id, { rejectWithValue }) => {
    try {
      await labsAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete lab');
    }
  }
);

export const verifyLab = createAsyncThunk(
  'labs/verifyLab',
  async (id, { rejectWithValue }) => {
    try {
      const response = await labsAPI.verify(id);
      return { id, lab: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to verify lab');
    }
  }
);

// Initial state
const initialState = {
  labs: [],
  currentLab: null,
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  },
  filters: {
    city: '',
    specialty: '',
    search: '',
    page: 1,
    limit: 10,
  },
};

// Slice
const labsSlice = createSlice({
  name: 'labs',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentLab: (state) => {
      state.currentLab = null;
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Labs
      .addCase(fetchLabs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLabs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.labs = action.payload.data;
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.pages,
          totalItems: action.payload.total,
          itemsPerPage: action.payload.data.length,
        };
      })
      .addCase(fetchLabs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Lab by ID
      .addCase(fetchLabById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLabById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentLab = action.payload.data;
      })
      .addCase(fetchLabById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Search Labs
      .addCase(searchLabs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchLabs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.labs = action.payload.data;
      })
      .addCase(searchLabs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Lab
      .addCase(createLab.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createLab.fulfilled, (state, action) => {
        state.isLoading = false;
        state.labs.push(action.payload.data);
      })
      .addCase(createLab.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update Lab
      .addCase(updateLab.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateLab.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.labs.findIndex(lab => lab._id === action.payload.data._id);
        if (index !== -1) {
          state.labs[index] = action.payload.data;
        }
        if (state.currentLab?._id === action.payload.data._id) {
          state.currentLab = action.payload.data;
        }
      })
      .addCase(updateLab.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete Lab
      .addCase(deleteLab.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteLab.fulfilled, (state, action) => {
        state.isLoading = false;
        state.labs = state.labs.filter(lab => lab._id !== action.payload);
        if (state.currentLab?._id === action.payload) {
          state.currentLab = null;
        }
      })
      .addCase(deleteLab.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Verify Lab
      .addCase(verifyLab.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyLab.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.labs.findIndex(lab => lab._id === action.payload.id);
        if (index !== -1) {
          state.labs[index] = action.payload.lab;
        }
        if (state.currentLab?._id === action.payload.id) {
          state.currentLab = action.payload.lab;
        }
      })
      .addCase(verifyLab.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setFilters, clearCurrentLab, resetFilters } = labsSlice.actions;
export default labsSlice.reducer;
