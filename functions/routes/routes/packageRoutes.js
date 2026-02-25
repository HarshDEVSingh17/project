const express = require('express');
const router = express.Router();
const {
  getPackages,
  getPackage,
  createPackage,
  updatePackage,
  deletePackage,
  getPackageCategories,
  getPopularPackages
} = require('../controllers/packageController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Public routes
router.get('/', getPackages);
router.get('/categories', getPackageCategories);
router.get('/popular', getPopularPackages);
router.get('/:id', getPackage);

// Admin only routes
router.post('/', protect, admin, createPackage);
router.put('/:id', protect, admin, updatePackage);
router.delete('/:id', protect, admin, deletePackage);

module.exports = router;
