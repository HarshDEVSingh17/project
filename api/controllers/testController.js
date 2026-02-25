const mongoose = require('mongoose');
const Test = require('../models/Test');

// @desc    Get all tests
// @route   GET /api/tests
// @access  Public
const getTests = async (req, res) => {
  try {
    const { testType, search, page = 1, limit = 10, NABL } = req.query;
    
    // Build query
    let query = {};
    
    if (testType) {
      query.testType = testType;
    }
    
    if (NABL !== undefined) {
      query.NABL = NABL === 'true';
    }
    
    if (search) {
      query.$or = [
        { testName: { $regex: search, $options: 'i' } },
        { testCode: { $regex: search, $options: 'i' } },
        { method: { $regex: search, $options: 'i' } }
      ];
    }

    const tests = await Test.find(query)
      .sort({ testCode: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Test.countDocuments(query);

    res.status(200).json({
      success: true,
      count: tests.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: tests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Search tests (alias for frontend)
// @route   GET /api/tests/search?q=cbc
// @access  Public
const searchTests = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const { testType, page = 1, limit = 10, NABL } = req.query;

    let query = {};
    if (testType) query.testType = testType;
    if (NABL !== undefined) query.NABL = NABL === 'true';

    if (q) {
      query.$or = [
        { testName: { $regex: q, $options: 'i' } },
        { testCode: { $regex: q, $options: 'i' } },
        { method: { $regex: q, $options: 'i' } },
      ];
    }

    const tests = await Test.find(query)
      .sort({ testCode: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Test.countDocuments(query);

    res.status(200).json({
      success: true,
      count: tests.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: tests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single test
// @route   GET /api/tests/:id
// @access  Public
const getTest = async (req, res) => {
  try {
    const idOrCode = req.params.id;
    const or = [{ testCode: idOrCode }];
    if (mongoose.Types.ObjectId.isValid(idOrCode)) {
      or.unshift({ _id: idOrCode });
    }

    const test = await Test.findOne({ $or: or });

    if (!test) {
      return res.status(404).json({
        success: false,
        error: 'Test not found'
      });
    }

    res.status(200).json({
      success: true,
      data: test
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create test
// @route   POST /api/tests
// @access  Private/Admin
const createTest = async (req, res) => {
  try {
    const test = await Test.create(req.body);

    res.status(201).json({
      success: true,
      data: test
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Test code already exists. Test codes must be unique.'
      });
    }
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update test
// @route   PUT /api/tests/:id
// @access  Private/Admin
const updateTest = async (req, res) => {
  try {
    const test = await Test.findOneAndUpdate(
      { 
        $or: [
          { _id: req.params.id },
          { testCode: req.params.id }
        ]
      },
      req.body,
      { new: true, runValidators: true }
    );

    if (!test) {
      return res.status(404).json({
        success: false,
        error: 'Test not found'
      });
    }

    res.status(200).json({
      success: true,
      data: test
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Test code already exists. Test codes must be unique.'
      });
    }
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete test
// @route   DELETE /api/tests/:id
// @access  Private/Admin
const deleteTest = async (req, res) => {
  try {
    const test = await Test.findOneAndDelete({ 
      $or: [
        { _id: req.params.id },
        { testCode: req.params.id }
      ]
    });

    if (!test) {
      return res.status(404).json({
        success: false,
        error: 'Test not found'
      });
    }

    res.status(200).json({
      success: true,
      data: test
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get test types
// @route   GET /api/tests/types
// @access  Public
const getTestTypes = async (req, res) => {
  try {
    const testTypes = await Test.distinct('testType');
    
    res.status(200).json({
      success: true,
      data: testTypes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Bulk insert tests
// @route   POST /api/tests/bulk
// @access  Private/Admin
const bulkInsertTests = async (req, res) => {
  try {
    const { tests } = req.body;
    
    if (!Array.isArray(tests) || tests.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Tests array is required and cannot be empty'
      });
    }

    const results = await Test.insertMany(tests, { ordered: false });
    
    res.status(201).json({
      success: true,
      message: `Successfully inserted ${results.length} test records`,
      data: results
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Duplicate test code found. Test codes must be unique.',
        details: error.writeErrors?.map(err => ({
          testCode: err.op.testCode,
          error: 'Duplicate test code'
        }))
      });
    }
    
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getTests,
  searchTests,
  getTest,
  createTest,
  updateTest,
  deleteTest,
  getTestTypes,
  bulkInsertTests
};
