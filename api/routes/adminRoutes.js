const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats,
  getUserBookings,
  getAllBookingsWithUsers,
  getBookingStats,
  updateBookingStatus,
  getDashboardOverview
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// All admin routes require authentication and admin role
router.use(protect);
router.use(admin);

// Dashboard
router.get('/dashboard', getDashboardOverview);

// User Management
router.get('/users', getAllUsers);
router.get('/users/stats', getUserStats);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/users/:userId/bookings', getUserBookings);

// Booking Management
router.get('/bookings', getAllBookingsWithUsers);
router.get('/bookings/stats', getBookingStats);
router.patch('/bookings/:id/status', updateBookingStatus);

module.exports = router;
