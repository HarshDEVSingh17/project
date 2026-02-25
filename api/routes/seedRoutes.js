const express = require('express');
const router = express.Router();
const { seedDatabase } = require('../controllers/seedController');
const { protect } = require('../middleware/auth');

// POST /api/seed/database - Seed the database with initial data
router.post('/database', protect, seedDatabase);

module.exports = router;
