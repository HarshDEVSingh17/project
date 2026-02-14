const express = require('express');
const router = express.Router();
const {
  getTests,
  getTest,
  createTest,
  updateTest,
  deleteTest,
  getTestTypes,
  bulkInsertTests
} = require('../controllers/testController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Public routes
router.get('/', getTests);
router.get('/types', getTestTypes);
router.get('/:id', getTest);

// Admin only routes
router.post('/', protect, admin, createTest);
router.post('/bulk', protect, admin, bulkInsertTests);
router.put('/:id', protect, admin, updateTest);
router.delete('/:id', protect, admin, deleteTest);

module.exports = router;
