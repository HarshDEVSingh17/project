const Package = require('../models/Package');
const Test = require('../models/Test');

// @desc    Get all packages
// @route   GET /api/packages
// @access  Public
const getPackages = async (req, res) => {
  try {
    const { category, suitableFor, search, page = 1, limit = 10, minPrice, maxPrice } = req.query;
    
    // Build query
    let query = { isActive: true };
    
    if (category) {
      query.category = category;
    }
    
    if (suitableFor) {
      query.suitableFor = suitableFor;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    const packages = await Package.find(query)
      .populate('testsIncluded.testId', 'name category price')
      .sort({ popularityScore: -1, name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Package.countDocuments(query);

    res.status(200).json({
      success: true,
      count: packages.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: packages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single package
// @route   GET /api/packages/:id
// @access  Public
const getPackage = async (req, res) => {
  try {
    const package = await Package.findById(req.params.id)
      .populate('testsIncluded.testId', 'name category description price duration preparation');

    if (!package) {
      return res.status(404).json({
        success: false,
        error: 'Package not found'
      });
    }

    res.status(200).json({
      success: true,
      data: package
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create package
// @route   POST /api/packages
// @access  Private/Admin
const createPackage = async (req, res) => {
  try {
    const package = await Package.create({
      ...req.body,
      createdBy: req.user.id
    });

    const populatedPackage = await Package.findById(package._id)
      .populate('testsIncluded.testId', 'name category price');

    res.status(201).json({
      success: true,
      data: populatedPackage
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update package
// @route   PUT /api/packages/:id
// @access  Private/Admin
const updatePackage = async (req, res) => {
  try {
    const package = await Package.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body, 
        lastUpdatedBy: req.user.id 
      },
      { new: true, runValidators: true }
    ).populate('testsIncluded.testId', 'name category price');

    if (!package) {
      return res.status(404).json({
        success: false,
        error: 'Package not found'
      });
    }

    res.status(200).json({
      success: true,
      data: package
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete package
// @route   DELETE /api/packages/:id
// @access  Private/Admin
const deletePackage = async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);

    if (!package) {
      return res.status(404).json({
        success: false,
        error: 'Package not found'
      });
    }

    const deletedPackage = await Package.findByIdAndDelete(req.params.id);
    if (!deletedPackage) {
      return res.status(404).json({ success: false, error: 'Package not found' });
    }

    res.status(200).json({ success: true, data: {} });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get package categories
// @route   GET /api/packages/categories
// @access  Public
const getPackageCategories = async (req, res) => {
  try {
    const categories = await Package.distinct('category');
    
    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get popular packages
// @route   GET /api/packages/popular
// @access  Public
const getPopularPackages = async (req, res) => {
  try {
    const packages = await Package.find({ 
      isActive: true, 
      popular: true 
    })
      .populate('testsIncluded.testId', 'name category price')
      .sort({ popularityScore: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: packages.length,
      data: packages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getPackages,
  getPackage,
  createPackage,
  updatePackage,
  deletePackage,
  getPackageCategories,
  getPopularPackages
};
