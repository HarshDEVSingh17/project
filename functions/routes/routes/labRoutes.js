const express = require('express');
const router = express.Router();
const {
  getLabs,
  getLab,
  createLab,
  updateLab,
  deleteLab,
  addLabReview,
  getLabSpecialties,
  getLabCities
} = require('../controllers/labController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Public routes
router.get('/', getLabs);
router.get('/specialties', getLabSpecialties);
router.get('/cities', getLabCities);
router.get('/:id', getLab);

// Private routes
router.post('/:id/reviews', protect, addLabReview);

// Admin only routes
router.post('/', protect, admin, createLab);
router.put('/:id', protect, admin, updateLab);
router.delete('/:id', protect, admin, deleteLab);

module.exports = router;
