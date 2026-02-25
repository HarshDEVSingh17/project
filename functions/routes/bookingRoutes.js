const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  uploadPrescription,
  getBookingStats,
  getAllBookings,
  updateBookingStatus,
  getAvailableTests,
  getAvailablePackages
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Public routes
router.get('/tests/available', getAvailableTests);
router.get('/packages/available', getAvailablePackages);

// Private routes
router.post('/', protect, createBooking);
router.get('/my-bookings', protect, getMyBookings);
router.get('/stats/summary', protect, getBookingStats);
router.get('/:id', protect, getBookingById);
router.put('/:id', protect, updateBooking);
router.patch('/:id/cancel', protect, cancelBooking);
router.patch('/:id/prescription', protect, uploadPrescription);

// Admin routes
router.get('/admin/all', protect, admin, getAllBookings);
router.patch('/admin/:id/status', protect, admin, updateBookingStatus);

module.exports = router;