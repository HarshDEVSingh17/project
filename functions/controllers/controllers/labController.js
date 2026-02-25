const LabPartner = require('../models/LabPartner');

// @desc    Get all lab partners
// @route   GET /api/labs
// @access  Public
const getLabs = async (req, res) => {
  try {
    const { 
      city, 
      specialty, 
      search, 
      page = 1, 
      limit = 10, 
      homeCollection,
      minRating,
      facilities 
    } = req.query;
    
    // Build query
    let query = { isActive: true, isVerified: true };
    
    if (city) {
      query['address.city'] = { $regex: city, $options: 'i' };
    }
    
    if (specialty) {
      query.specialties = { $in: Array.isArray(specialty) ? specialty : [specialty] };
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'address.city': { $regex: search, $options: 'i' } },
        { specialties: { $regex: search, $options: 'i' } }
      ];
    }

    if (homeCollection === 'true') {
      query['homeCollection.available'] = true;
    }

    if (minRating) {
      query['rating.average'] = { $gte: parseFloat(minRating) };
    }

    if (facilities) {
      const facilityArray = Array.isArray(facilities) ? facilities : [facilities];
      query.facilities = { $in: facilityArray };
    }

    const labs = await LabPartner.find(query)
      .select('-reviews -internalNotes')
      .sort({ 'rating.average': -1, name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await LabPartner.countDocuments(query);

    res.status(200).json({
      success: true,
      count: labs.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: labs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single lab
// @route   GET /api/labs/:id
// @access  Public
const getLab = async (req, res) => {
  try {
    const lab = await LabPartner.findById(req.params.id)
      .populate('reviews.userId', 'name');

    if (!lab) {
      return res.status(404).json({
        success: false,
        error: 'Lab not found'
      });
    }

    res.status(200).json({
      success: true,
      data: lab
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create lab partner
// @route   POST /api/labs
// @access  Private/Admin
const createLab = async (req, res) => {
  try {
    const lab = await LabPartner.create({
      ...req.body,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      data: lab
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update lab partner
// @route   PUT /api/labs/:id
// @access  Private/Admin
const updateLab = async (req, res) => {
  try {
    const lab = await LabPartner.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!lab) {
      return res.status(404).json({
        success: false,
        error: 'Lab not found'
      });
    }

    res.status(200).json({
      success: true,
      data: lab
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete lab partner
// @route   DELETE /api/labs/:id
// @access  Private/Admin
const deleteLab = async (req, res) => {
  try {
    const lab = await LabPartner.findById(req.params.id);

    if (!lab) {
      return res.status(404).json({
        success: false,
        error: 'Lab not found'
      });
    }

    await lab.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add lab review
// @route   POST /api/labs/:id/reviews
// @access  Private
const addLabReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    const lab = await LabPartner.findById(req.params.id);
    
    if (!lab) {
      return res.status(404).json({
        success: false,
        error: 'Lab not found'
      });
    }

    // Add review
    lab.reviews.push({
      userId: req.user.id,
      rating,
      comment,
      date: new Date()
    });

    // Update rating
    const totalRating = lab.reviews.reduce((sum, review) => sum + review.rating, 0);
    lab.rating.average = totalRating / lab.reviews.length;
    lab.rating.count = lab.reviews.length;

    await lab.save();

    res.status(201).json({
      success: true,
      data: lab
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get lab specialties
// @route   GET /api/labs/specialties
// @access  Public
const getLabSpecialties = async (req, res) => {
  try {
    const specialties = await LabPartner.distinct('specialties', { 
      isActive: true, 
      isVerified: true 
    });
    
    res.status(200).json({
      success: true,
      data: specialties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get cities with labs
// @route   GET /api/labs/cities
// @access  Public
const getLabCities = async (req, res) => {
  try {
    const cities = await LabPartner.distinct('address.city', { 
      isActive: true, 
      isVerified: true 
    });
    
    res.status(200).json({
      success: true,
      data: cities.sort()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getLabs,
  getLab,
  createLab,
  updateLab,
  deleteLab,
  addLabReview,
  getLabSpecialties,
  getLabCities
};
