const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
  getProductStats,
  bulkInsertProducts
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Public routes - anyone can view products
router.get('/', getProducts);
router.get('/:id', getProduct);

// Admin only routes - require authentication and admin role
router.post('/', protect, admin, createProduct);
router.post('/bulk', protect, admin, bulkInsertProducts);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

// Admin specific routes
router.get('/admin/all', protect, admin, getAdminProducts);
router.get('/admin/stats', protect, admin, getProductStats);

module.exports = router;
