import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import testsSlice from './slices/testsSlice';
import packagesSlice from './slices/packagesSlice';
import labsSlice from './slices/labsSlice';
import bookingsSlice from './slices/bookingsSlice';
import uiSlice from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    tests: testsSlice,
    packages: packagesSlice,
    labs: labsSlice,
    bookings: bookingsSlice,
    ui: uiSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export default store;
