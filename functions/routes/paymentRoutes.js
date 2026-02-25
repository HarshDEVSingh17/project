const express = require('express');
const router = express.Router();
const {
  getPayments,
  getPayment,
  createPayment,
  updatePaymentStatus,
  processRefund,
  getPaymentStats,
  getAllPayments,
  getRevenueStats
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Private routes
router.get('/', protect, getPayments);
router.get('/stats', protect, getPaymentStats);
router.get('/:id', protect, getPayment);
router.post('/', protect, createPayment);

// Admin only routes
router.patch('/:id/status', protect, admin, updatePaymentStatus);
router.post('/:id/refund', protect, admin, processRefund);
router.get('/admin/all', protect, admin, getAllPayments);
router.get('/admin/revenue', protect, admin, getRevenueStats);

module.exports = router;
