const express = require('express');
const router = express.Router();
const Test = require('../models/Test');
const Package = require('../models/Package');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    const testCategories = await Test.distinct('category', { isActive: true });
    const packageCategories = await Package.distinct('category', { isActive: true });
    
    // Combine and deduplicate categories
    const allCategories = [...new Set([...testCategories, ...packageCategories])];
    
    res.status(200).json({
      success: true,
      data: {
        testCategories,
        packageCategories,
        allCategories
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
