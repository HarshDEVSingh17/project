const SampleCollection = require('../models/SampleCollection');
const Booking = require('../models/Booking');

// @desc    Get user sample collections
// @route   GET /api/collection
// @access  Private
const getSampleCollections = async (req, res) => {
  try {
    const { 
      status, 
      collectionType, 
      page = 1, 
      limit = 10, 
      startDate, 
      endDate 
    } = req.query;
    
    let query = { userId: req.user.id };
    
    if (status) {
      query.status = status;
    }
    
    if (collectionType) {
      query.collectionType = collectionType;
    }
    
    if (startDate || endDate) {
      query['scheduledSlot.date'] = {};
      if (startDate) query['scheduledSlot.date'].$gte = new Date(startDate);
      if (endDate) query['scheduledSlot.date'].$lte = new Date(endDate);
    }

    const collections = await SampleCollection.find(query)
      .populate('bookingId', 'bookingId totalAmount')
      .populate('labId', 'name address phone')
      .populate('tests.testId', 'name category')
      .sort({ 'scheduledSlot.date': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await SampleCollection.countDocuments(query);

    res.status(200).json({
      success: true,
      count: collections.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: collections
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single sample collection
// @route   GET /api/collection/:id
// @access  Private
const getSampleCollection = async (req, res) => {
  try {
    const collection = await SampleCollection.findById(req.params.id)
      .populate('bookingId', 'bookingId totalAmount')
      .populate('userId', 'name email phone')
      .populate('labId', 'name address phone email')
      .populate('tests.testId', 'name category description');

    if (!collection) {
      return res.status(404).json({
        success: false,
        error: 'Sample collection not found'
      });
    }

    // Check if user owns this collection or is admin
    if (collection.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this collection'
      });
    }

    res.status(200).json({
      success: true,
      data: collection
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create sample collection
// @route   POST /api/collection
// @access  Private
const createSampleCollection = async (req, res) => {
  try {
    const collection = await SampleCollection.create({
      ...req.body,
      userId: req.user.id,
      createdBy: req.user.id
    });

    const populatedCollection = await SampleCollection.findById(collection._id)
      .populate('bookingId', 'bookingId')
      .populate('labId', 'name')
      .populate('tests.testId', 'name');

    res.status(201).json({
      success: true,
      data: populatedCollection
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update sample collection
// @route   PUT /api/collection/:id
// @access  Private/Admin
const updateSampleCollection = async (req, res) => {
  try {
    const collection = await SampleCollection.findByIdAndUpdate(
      req.params.id,
      { 
        ...req.body, 
        lastModifiedBy: req.user.id 
      },
      { new: true, runValidators: true }
    ).populate('tests.testId', 'name category');

    if (!collection) {
      return res.status(404).json({
        success: false,
        error: 'Sample collection not found'
      });
    }

    res.status(200).json({
      success: true,
      data: collection
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update collection status
// @route   PATCH /api/collection/:id/status
// @access  Private/Admin
const updateCollectionStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    
    const collection = await SampleCollection.findById(req.params.id);

    if (!collection) {
      return res.status(404).json({
        success: false,
        error: 'Sample collection not found'
      });
    }

    collection.status = status;
    collection.lastModifiedBy = req.user.id;

    // Add status update to tracking
    collection.tracking.statusUpdates.push({
      status,
      note,
      updatedBy: req.user.name || 'System'
    });

    // Update actual collection time if completed
    if (status === 'collected') {
      collection.actualCollectionTime = {
        ...collection.actualCollectionTime,
        collectionEndTime: new Date()
      };
    }

    await collection.save();

    res.status(200).json({
      success: true,
      data: collection
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update tracking location
// @route   PATCH /api/collection/:id/tracking
// @access  Private/Admin
const updateTracking = async (req, res) => {
  try {
    const { latitude, longitude, estimatedArrival } = req.body;
    
    const collection = await SampleCollection.findById(req.params.id);

    if (!collection) {
      return res.status(404).json({
        success: false,
        error: 'Sample collection not found'
      });
    }

    collection.tracking.technicianLocation = {
      latitude,
      longitude,
      lastUpdated: new Date()
    };

    if (estimatedArrival) {
      collection.tracking.estimatedArrival = new Date(estimatedArrival);
    }

    await collection.save();

    res.status(200).json({
      success: true,
      data: collection
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add collection feedback
// @route   POST /api/collection/:id/feedback
// @access  Private
const addFeedback = async (req, res) => {
  try {
    const { patientRating, patientComments, technicianRating, technicianComments } = req.body;
    
    const collection = await SampleCollection.findById(req.params.id);

    if (!collection) {
      return res.status(404).json({
        success: false,
        error: 'Sample collection not found'
      });
    }

    // Check if user owns this collection
    if (collection.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to add feedback to this collection'
      });
    }

    collection.feedback = {
      patientRating,
      patientComments,
      technicianRating,
      technicianComments,
      submittedAt: new Date()
    };

    await collection.save();

    res.status(200).json({
      success: true,
      data: collection
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Reschedule collection
// @route   PATCH /api/collection/:id/reschedule
// @access  Private
const rescheduleCollection = async (req, res) => {
  try {
    const { date, startTime, endTime, reason } = req.body;
    
    const collection = await SampleCollection.findById(req.params.id);

    if (!collection) {
      return res.status(404).json({
        success: false,
        error: 'Sample collection not found'
      });
    }

    // Check if user owns this collection
    if (collection.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to reschedule this collection'
      });
    }

    // Check if collection can be rescheduled
    if (!['scheduled', 'assigned'].includes(collection.status)) {
      return res.status(400).json({
        success: false,
        error: 'Cannot reschedule collection in current status'
      });
    }

    collection.scheduledSlot = {
      date: new Date(date),
      startTime,
      endTime,
      timezone: collection.scheduledSlot.timezone
    };

    collection.status = 'rescheduled';
    collection.notes = reason || 'Rescheduled by user';
    collection.lastModifiedBy = req.user.id;

    await collection.save();

    res.status(200).json({
      success: true,
      data: collection
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all sample collections (Admin)
// @route   GET /api/collection/admin/all
// @access  Private/Admin
const getAllSampleCollections = async (req, res) => {
  try {
    const { 
      status, 
      labId, 
      collectionType, 
      page = 1, 
      limit = 20, 
      startDate, 
      endDate 
    } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (labId) {
      query.labId = labId;
    }
    
    if (collectionType) {
      query.collectionType = collectionType;
    }
    
    if (startDate || endDate) {
      query['scheduledSlot.date'] = {};
      if (startDate) query['scheduledSlot.date'].$gte = new Date(startDate);
      if (endDate) query['scheduledSlot.date'].$lte = new Date(endDate);
    }

    const collections = await SampleCollection.find(query)
      .populate('userId', 'name email phone')
      .populate('labId', 'name')
      .populate('bookingId', 'bookingId')
      .sort({ 'scheduledSlot.date': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await SampleCollection.countDocuments(query);

    res.status(200).json({
      success: true,
      count: collections.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: collections
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get collection statistics (Admin)
// @route   GET /api/collection/admin/stats
// @access  Private/Admin
const getCollectionStats = async (req, res) => {
  try {
    const stats = await SampleCollection.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalCollections = await SampleCollection.countDocuments();
    const todayCollections = await SampleCollection.countDocuments({
      'scheduledSlot.date': {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999))
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalCollections,
        todayCollections,
        statusBreakdown: stats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getSampleCollections,
  getSampleCollection,
  createSampleCollection,
  updateSampleCollection,
  updateCollectionStatus,
  updateTracking,
  addFeedback,
  rescheduleCollection,
  getAllSampleCollections,
  getCollectionStats
};
