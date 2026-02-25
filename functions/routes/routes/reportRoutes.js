const express = require('express');
const router = express.Router();
const {
  getReports,
  getReport,
  createReport,
  updateReport,
  updateReportStatus,
  downloadReport,
  getAllReports,
  getCriticalValueReports
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Private routes
router.get('/', protect, getReports);
router.get('/:id', protect, getReport);
router.get('/:id/download', protect, downloadReport);

// Admin only routes
router.post('/', protect, admin, createReport);
router.put('/:id', protect, admin, updateReport);
router.patch('/:id/status', protect, admin, updateReportStatus);
router.get('/admin/all', protect, admin, getAllReports);
router.get('/critical-values', protect, admin, getCriticalValueReports);

module.exports = router;
