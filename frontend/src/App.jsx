import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getProfile } from './store/slices/authSlice';
import { Toaster } from 'react-hot-toast';

// Layout Components
import Layout from './components/Layout/Layout';
import AdminLayout from './components/Layout/AdminLayout';

// Auth Components
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// User Pages
import Home from './pages/User/Home';
import Tests from './pages/User/Tests';
import TestDetail from './pages/User/TestDetail';
import Packages from './pages/User/Packages';
import PackageDetail from './pages/User/PackageDetail';
import Labs from './pages/User/Labs';
import LabDetail from './pages/User/LabDetail';
import Cart from './pages/User/Cart';
import Checkout from './pages/User/Checkout';
import BookingSuccess from './pages/User/BookingSuccess';
import Bookings from './pages/User/Bookings';
import BookingDetail from './pages/User/BookingDetail';
import Reports from './pages/User/Reports';
import Profile from './pages/Auth/Profile';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminTests from './pages/Admin/Tests';
import AdminTestForm from './pages/Admin/TestForm';
import AdminPackages from './pages/Admin/Packages';
import AdminPackageForm from './pages/Admin/PackageForm';
import AdminLabs from './pages/Admin/Labs';
import AdminLabForm from './pages/Admin/LabForm';
import AdminBookings from './pages/Admin/Bookings';
import AdminBookingDetail from './pages/Admin/BookingDetail';
import AdminReports from './pages/Admin/Reports';
import AdminUsers from './pages/Admin/Users';

// Protected Route Components
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AdminRoute from './components/Auth/AdminRoute';

// Loading Component
import LoadingSpinner from './components/UI/LoadingSpinner';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading, user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Check for tokens on app load and load user data if token exists
    const token = localStorage.getItem('token');
    if (token && !isAuthenticated && !isLoading) {
      dispatch(getProfile());
    }
  }, [isAuthenticated, isLoading, dispatch]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/test" element={<Navigate to="/tests" replace />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/tests/:id" element={<TestDetail />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/packages/:id" element={<PackageDetail />} />
        <Route path="/labs" element={<Labs />} />
        <Route path="/labs/:id" element={<LabDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/booking-success/:id" element={<BookingSuccess />} />
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />
        
        {/* Protected User Routes */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
        <Route path="/bookings/:id" element={<ProtectedRoute><BookingDetail /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="tests" element={<AdminTests />} />
          <Route path="tests/new" element={<AdminTestForm />} />
          <Route path="tests/:id/edit" element={<AdminTestForm />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="packages/new" element={<AdminPackageForm />} />
          <Route path="packages/:id/edit" element={<AdminPackageForm />} />
          <Route path="labs" element={<AdminLabs />} />
          <Route path="labs/new" element={<AdminLabForm />} />
          <Route path="labs/:id/edit" element={<AdminLabForm />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="bookings/:id" element={<AdminBookingDetail />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
        
        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default App;
