const express = require('express');
const router = express.Router();
const {
  getSampleCollections,
  getSampleCollection,
  createSampleCollection,
  updateSampleCollection,
  updateCollectionStatus,
  updateTracking,
  addFeedback,
  rescheduleCollection,
  getAllSampleCollections,
  getCollectionStats
} = require('../controllers/sampleCollectionController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Private routes
router.get('/', protect, getSampleCollections);
router.get('/:id', protect, getSampleCollection);
router.post('/', protect, createSampleCollection);
router.post('/:id/feedback', protect, addFeedback);
router.patch('/:id/reschedule', protect, rescheduleCollection);

// Admin only routes
router.put('/:id', protect, admin, updateSampleCollection);
router.patch('/:id/status', protect, admin, updateCollectionStatus);
router.patch('/:id/tracking', protect, admin, updateTracking);
router.get('/admin/all', protect, admin, getAllSampleCollections);
router.get('/admin/stats', protect, admin, getCollectionStats);

module.exports = router;
