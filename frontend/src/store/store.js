import { configureStore } from '@reduxjs/toolkit';
import { apiSlice } from './apiSlice';
import authReducer from './slices/authSlice';
import testsReducer from './slices/testsSlice';
import cartReducer from './slices/cartSlice';
import packagesReducer from './slices/packagesSlice';
import labsReducer from './slices/labsSlice';
import bookingsReducer from './slices/bookingsSlice';

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,
    tests: testsReducer,
    cart: cartReducer,
    packages: packagesReducer,
    labs: labsReducer,
    bookings: bookingsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});
