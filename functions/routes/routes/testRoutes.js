const express = require('express');
const router = express.Router();
const {
  getTests,
  searchTests,
  getTest,
  createTest,
  updateTest,
  deleteTest,
  getTestTypes,
  bulkInsertTests
} = require('../controllers/testController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');
// ─── Public routes ────────────────────────────────────────────────────────────
// ✅ RULE: All static routes MUST come before /:id routes
router.get('/', getTests);
router.get('/search', searchTests); // ✅ frontend calls /tests/search?q=...
// ✅ FIXED: /types and /categories both point to getTestTypes
// Your frontend calls /tests/categories — this was hitting /:id before (causing the ObjectId crash)
router.get('/types',      getTestTypes);   // keeps existing route working
router.get('/categories', getTestTypes);   // ✅ NEW: alias for frontend compatibility
// ✅ FIXED: /:id is now LAST — only matches if no static route above catches it
router.get('/:id', getTest);
// ─── Admin only routes ────────────────────────────────────────────────────────
// ✅ FIXED: /bulk must be before /:id pattern on POST as well
router.post('/bulk', protect, admin, bulkInsertTests);  // ✅ static first
router.post('/',     protect, admin, createTest);

router.put('/:id',    protect, admin, updateTest);
router.delete('/:id', protect, admin, deleteTest);

module.exports = router;