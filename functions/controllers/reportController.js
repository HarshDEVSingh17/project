const Report = require('../models/Report');
const Booking = require('../models/Booking');

// @desc    Get user reports
// @route   GET /api/reports
// @access  Private
const getReports = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, startDate, endDate } = req.query;
    
    let query = { userId: req.user.id };
    
    if (status) {
      query.status = status;
    }
    
    if (startDate || endDate) {
      query['sampleInfo.completionDate'] = {};
      if (startDate) query['sampleInfo.completionDate'].$gte = new Date(startDate);
      if (endDate) query['sampleInfo.completionDate'].$lte = new Date(endDate);
    }

    const reports = await Report.find(query)
      .populate('bookingId', 'bookingId totalAmount')
      .populate('labId', 'name address')
      .populate('tests.testId', 'name category')
      .sort({ 'sampleInfo.completionDate': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(query);

    res.status(200).json({
      success: true,
      count: reports.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Private
const getReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('bookingId', 'bookingId totalAmount')
      .populate('userId', 'name email phone')
      .populate('labId', 'name address phone email')
      .populate('tests.testId', 'name category description');

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    // Check if user owns this report or is admin
    if (report.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this report'
      });
    }

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create report
// @route   POST /api/reports
// @access  Private/Admin
const createReport = async (req, res) => {
  try {
    const report = await Report.create({
      ...req.body,
      createdBy: req.user.id
    });

    const populatedReport = await Report.findById(report._id)
      .populate('bookingId', 'bookingId')
      .populate('labId', 'name')
      .populate('tests.testId', 'name');

    res.status(201).json({
      success: true,
      data: populatedReport
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update report
// @route   PUT /api/reports/:id
// @access  Private/Admin
const updateReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('tests.testId', 'name category');

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update report status
// @route   PATCH /api/reports/:id/status
// @access  Private/Admin
const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        ...(status === 'completed' && { 'sampleInfo.completionDate': new Date() }),
        ...(status === 'verified' && { 'pathologist.verificationDate': new Date() })
      },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Download report
// @route   GET /api/reports/:id/download
// @access  Private
const downloadReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        error: 'Report not found'
      });
    }

    // Check if user owns this report or is admin
    if (report.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to download this report'
      });
    }

    // Mark as viewed in patient portal
    report.delivery.patientPortal.viewedAt = new Date();
    await report.save();

    // In a real implementation, you would generate PDF here
    res.status(200).json({
      success: true,
      message: 'Report download link generated',
      downloadUrl: `/reports/${report.reportId}.pdf`,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all reports (Admin)
// @route   GET /api/reports/admin/all
// @access  Private/Admin
const getAllReports = async (req, res) => {
  try {
    const { status, labId, page = 1, limit = 20, startDate, endDate } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (labId) {
      query.labId = labId;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const reports = await Report.find(query)
      .populate('userId', 'name email phone')
      .populate('labId', 'name')
      .populate('bookingId', 'bookingId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(query);

    res.status(200).json({
      success: true,
      count: reports.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get critical value reports
// @route   GET /api/reports/critical-values
// @access  Private/Admin
const getCriticalValueReports = async (req, res) => {
  try {
    const reports = await Report.find({ 
      isAbnormal: true,
      criticalValues: { $exists: true, $ne: [] }
    })
      .populate('userId', 'name phone email')
      .populate('labId', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getReports,
  getReport,
  createReport,
  updateReport,
  updateReportStatus,
  downloadReport,
  getAllReports,
  getCriticalValueReports
};
