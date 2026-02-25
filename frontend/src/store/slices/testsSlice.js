import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { testsAPI } from '../../services/api';   // ✅ FIXED: was "/src/services/api.js" (Vite cache path)

// ─── Async Thunks ─────────────────────────────────────────────────────────────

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

// ─── Initial State ────────────────────────────────────────────────────────────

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

// ─── Helper: safely extract tests array from any backend response shape ───────
// Handles: { data: [] } | { tests: [] } | [] | { data: { tests: [] } }
const extractTests = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.tests)) return payload.tests;
  if (Array.isArray(payload?.data?.tests)) return payload.data.tests;
  return [];
};

const extractCategories = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.categories)) return payload.categories;
  return [];
};

// ─── Slice ────────────────────────────────────────────────────────────────────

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
      // ── Fetch Tests ──────────────────────────────────────────────────────
      .addCase(fetchTests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = extractTests(action.payload);  // ✅ FIXED: safe extraction
        state.pagination = {
          currentPage: action.payload?.currentPage ?? action.payload?.page ?? 1,
          totalPages:  action.payload?.pages ?? action.payload?.totalPages ?? 1,
          totalItems:  action.payload?.total ?? action.payload?.totalItems ?? state.tests.length,
          itemsPerPage: state.tests.length,
        };
      })
      .addCase(fetchTests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ── Fetch Test By ID ─────────────────────────────────────────────────
      .addCase(fetchTestById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTestById.fulfilled, (state, action) => {
        state.isLoading = false;
        // ✅ FIXED: handle both { data: {} } and plain object
        state.currentTest = action.payload?.data ?? action.payload;
      })
      .addCase(fetchTestById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ── Search Tests ─────────────────────────────────────────────────────
      .addCase(searchTests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchTests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = extractTests(action.payload);  // ✅ FIXED: safe extraction
      })
      .addCase(searchTests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ── Fetch Tests By Category ──────────────────────────────────────────
      .addCase(fetchTestsByCategory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTestsByCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = extractTests(action.payload);  // ✅ FIXED: safe extraction
      })
      .addCase(fetchTestsByCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ── Fetch Categories ─────────────────────────────────────────────────
      .addCase(fetchTestCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTestCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = extractCategories(action.payload);  // ✅ FIXED: safe extraction
      })
      .addCase(fetchTestCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ── Create Test ──────────────────────────────────────────────────────
      .addCase(createTest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTest.fulfilled, (state, action) => {
        state.isLoading = false;
        const newTest = action.payload?.data ?? action.payload;
        if (newTest) state.tests.push(newTest);  // ✅ FIXED: guard against undefined push
      })
      .addCase(createTest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ── Update Test ──────────────────────────────────────────────────────
      .addCase(updateTest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTest.fulfilled, (state, action) => {
        state.isLoading = false;
        const updated = action.payload?.data ?? action.payload;
        if (updated?._id) {
          const index = state.tests.findIndex((t) => t._id === updated._id);
          if (index !== -1) state.tests[index] = updated;
          if (state.currentTest?._id === updated._id) state.currentTest = updated;
        }
      })
      .addCase(updateTest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ── Delete Test ──────────────────────────────────────────────────────
      .addCase(deleteTest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteTest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tests = state.tests.filter((t) => t._id !== action.payload);
        if (state.currentTest?._id === action.payload) state.currentTest = null;
      })
      .addCase(deleteTest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setFilters, clearCurrentTest, resetFilters } = testsSlice.actions;
export default testsSlice.reducer;