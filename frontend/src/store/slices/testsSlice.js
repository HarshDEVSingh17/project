import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { testsAPI } from '../../services/api';

// Async thunks
export const fetchTests = createAsyncThunk(
  'tests/fetchTests',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await testsAPI.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch tests');
    }
  }
);

export const fetchTestById = createAsyncThunk(
  'tests/fetchTestById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await testsAPI.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch test');
    }
  }
);

export const searchTests = createAsyncThunk(
  'tests/searchTests',
  async (query, { rejectWithValue }) => {
    try {
      const response = await testsAPI.search(query);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to search tests');
    }
  }
);

export const fetchTestsByCategory = createAsyncThunk(
  'tests/fetchTestsByCategory',
  async (category, { rejectWithValue }) => {
    try {
      const response = await testsAPI.getByCategory(category);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch tests by category');
    }
  }
);

export const fetchTestCategories = createAsyncThunk(
  'tests/fetchTestCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await testsAPI.getCategories();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch categories');
    }
  }
);

export const createTest = createAsyncThunk(
  'tests/createTest',
  async (testData, { rejectWithValue }) => {
    try {
      const response = await testsAPI.create(testData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create test');
    }
  }
);

export const updateTest = createAsyncThunk(
  'tests/updateTest',
  async ({ id, testData }, { rejectWithValue }) => {
    try {
      const response = await testsAPI.update(id, testData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update test');
    }
  }
);

export const deleteTest = createAsyncThunk(
  'tests/deleteTest',
  async (id, { rejectWithValue }) => {
    try {
      await testsAPI.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete test');
    }
  }
);

// Initial state
const initialState = {
  tests: [],
  currentTest: null,
  categories: [],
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
    page: 1,
    limit: 10,
  },
};

// Slice
const testsSlice = createSlice({
  name: 'tests',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearCurrentTest: (state) => {
      state.currentTest = null;
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Tests
      .addCase(fetchTests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = action.payload.data;
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.pages,
          totalItems: action.payload.total,
          itemsPerPage: action.payload.data.length,
        };
      })
      .addCase(fetchTests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Test by ID
      .addCase(fetchTestById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTestById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTest = action.payload.data;
      })
      .addCase(fetchTestById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Search Tests
      .addCase(searchTests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchTests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = action.payload.data;
      })
      .addCase(searchTests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Tests by Category
      .addCase(fetchTestsByCategory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTestsByCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = action.payload.data;
      })
      .addCase(fetchTestsByCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Categories
      .addCase(fetchTestCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTestCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload.data;
      })
      .addCase(fetchTestCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Test
      .addCase(createTest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests.push(action.payload.data);
      })
      .addCase(createTest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update Test
      .addCase(updateTest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTest.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.tests.findIndex(test => test._id === action.payload.data._id);
        if (index !== -1) {
          state.tests[index] = action.payload.data;
        }
        if (state.currentTest?._id === action.payload.data._id) {
          state.currentTest = action.payload.data;
        }
      })
      .addCase(updateTest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete Test
      .addCase(deleteTest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteTest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = state.tests.filter(test => test._id !== action.payload);
        if (state.currentTest?._id === action.payload) {
          state.currentTest = null;
        }
      })
      .addCase(deleteTest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setFilters, clearCurrentTest, resetFilters } = testsSlice.actions;
export default testsSlice.reducer;
