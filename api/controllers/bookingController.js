const Booking = require('../models/Booking');
const Test = require('../models/Test');
const Package = require('../models/Package');
const asyncHandler = require('express-async-handler');
const crypto = require('crypto');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = asyncHandler(async (req, res) => {
  const {
    userName,
    fullName,
    mobileNumber,
    gender,
    age,
    address,
    testType,
    selectedTests,
    selectedPackage,
    totalAmount,
    preferredDate,
    preferredTimeSlot,
    specialInstructions
  } = req.body;

  // Validate test selection based on type
  if (testType === 'individual' && (!selectedTests || selectedTests.length === 0)) {
    res.status(400);
    throw new Error('Please select at least one test');
  }

  if (testType === 'package' && !selectedPackage) {
    res.status(400);
    throw new Error('Please select a package');
  }

  // Handle prescription file if uploaded
  let prescription = null;
  if (req.file) {
    const fileHash = crypto
      .createHash('sha256')
      .update(req.file.buffer)
      .digest('hex');

    prescription = {
      fileName: req.file.originalname,
      fileUrl: req.file.path || req.file.location, // Depends on your storage (local/cloud)
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileHash: fileHash
    };
  }

  // Create booking
  const booking = await Booking.create({
    userId: req.user._id,
    userName,
    fullName,
    mobileNumber,
    gender,
    age,
    address,
    testType,
    selectedTests: testType === 'individual' ? selectedTests : undefined,
    selectedPackage: testType === 'package' ? selectedPackage : undefined,
    prescription,
    totalAmount,
    preferredDate,
    preferredTimeSlot,
    specialInstructions,
    lastModifiedBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: 'Booking created successfully',
    data: booking
  });
});

// @desc    Get all bookings for logged-in user
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10, sort = '-createdAt' } = req.query;

  const filter = { userId: req.user._id };

  if (status) {
    filter.bookingStatus = status;
  }

  const skip = (page - 1) * limit;

  const bookings = await Booking.getBookings(filter, {
    sort,
    limit: parseInt(limit),
    skip,
    populate: [
      { path: 'selectedTests.testId', select: 'name category' },
      { path: 'selectedPackage.packageId', select: 'name description' }
    ]
  });

  const total = await Booking.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: bookings.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: bookings
  });
});

// @desc    Get single booking by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('selectedTests.testId', 'name category description')
    .populate('selectedPackage.packageId', 'name description testsIncluded');

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Check if user owns this booking (or is admin)
  if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this booking');
  }

  res.status(200).json({
    success: true,
    data: booking
  });
});

// @desc    Update booking (only before confirmation)
// @route   PUT /api/bookings/:id
// @access  Private
exports.updateBooking = asyncHandler(async (req, res) => {
  let booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Check ownership
  if (booking.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this booking');
  }

  // Can only update pending bookings
  if (booking.bookingStatus !== 'pending') {
    res.status(400);
    throw new Error('Cannot update booking after confirmation');
  }

  // Handle prescription update
  if (req.file) {
    const fileHash = crypto
      .createHash('sha256')
      .update(req.file.buffer)
      .digest('hex');

    req.body.prescription = {
      fileName: req.file.originalname,
      fileUrl: req.file.path || req.file.location,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileHash: fileHash
    };
  }

  // Update allowed fields
  const allowedUpdates = [
    'fullName',
    'mobileNumber',
    'gender',
    'age',
    'address',
    'preferredDate',
    'preferredTimeSlot',
    'specialInstructions',
    'prescription'
  ];

  allowedUpdates.forEach(field => {
    if (req.body[field] !== undefined) {
      booking[field] = req.body[field];
    }
  });

  booking.lastModifiedBy = req.user._id;
  await booking.save();

  res.status(200).json({
    success: true,
    message: 'Booking updated successfully',
    data: booking
  });
});

// @desc    Cancel booking
// @route   PATCH /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Check ownership
  if (booking.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to cancel this booking');
  }

  // Check if already cancelled or completed
  if (booking.bookingStatus === 'cancelled') {
    res.status(400);
    throw new Error('Booking is already cancelled');
  }

  if (booking.bookingStatus === 'completed') {
    res.status(400);
    throw new Error('Cannot cancel completed booking');
  }

  const { reason } = req.body;

  if (!reason) {
    res.status(400);
    throw new Error('Please provide cancellation reason');
  }

  await booking.cancelBooking(reason, req.user._id);

  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully',
    data: booking
  });
});

// @desc    Upload/Update prescription
// @route   PATCH /api/bookings/:id/prescription
// @access  Private
exports.uploadPrescription = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  // Check ownership
  if (booking.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this booking');
  }

  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a prescription file');
  }

  const fileHash = crypto
    .createHash('sha256')
    .update(req.file.buffer)
    .digest('hex');

  booking.prescription = {
    fileName: req.file.originalname,
    fileUrl: req.file.path || req.file.location,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    fileHash: fileHash
  };

  booking.lastModifiedBy = req.user._id;
  await booking.save();

  res.status(200).json({
    success: true,
    message: 'Prescription uploaded successfully',
    data: booking
  });
});

// @desc    Get booking statistics
// @route   GET /api/bookings/stats/summary
// @access  Private
exports.getBookingStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const stats = await Booking.aggregate([
    { $match: { userId: userId } },
    {
      $group: {
        _id: '$bookingStatus',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' }
      }
    }
  ]);

  const totalBookings = await Booking.countDocuments({ userId });
  const totalSpent = await Booking.aggregate([
    { $match: { userId, bookingStatus: { $in: ['completed', 'sample_collected'] } } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalBookings,
      totalSpent: totalSpent[0]?.total || 0,
      statusBreakdown: stats
    }
  });
});

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings/admin/all
// @access  Private/Admin
exports.getAllBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20, sort = '-createdAt', search } = req.query;

  const filter = {};

  if (status) {
    filter.bookingStatus = status;
  }

  if (search) {
    filter.$or = [
      { bookingId: { $regex: search, $options: 'i' } },
      { fullName: { $regex: search, $options: 'i' } },
      { mobileNumber: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (page - 1) * limit;

  const bookings = await Booking.getBookings(filter, {
    sort,
    limit: parseInt(limit),
    skip,
    populate: [
      { path: 'userId', select: 'name email' },
      { path: 'selectedTests.testId', select: 'name' }
    ]
  });

  const total = await Booking.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: bookings.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: bookings
  });
});

// @desc    Update booking status (Admin)
// @route   PATCH /api/bookings/admin/:id/status
// @access  Private/Admin
exports.updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    res.status(400);
    throw new Error('Please provide booking status');
  }

  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  booking.bookingStatus = status;
  booking.lastModifiedBy = req.user._id;
  await booking.save();

  res.status(200).json({
    success: true,
    message: 'Booking status updated successfully',
    data: booking
  });
});

// @desc    Get available tests for booking
// @route   GET /api/bookings/tests/available
// @access  Public
exports.getAvailableTests = asyncHandler(async (req, res) => {
  const { category } = req.query;

  const filter = { isActive: true };
  if (category) {
    filter.category = category;
  }

  const tests = await Test.find(filter)
    .select('name description category price duration preparation')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: tests.length,
    data: tests
  });
});

// @desc    Get available packages for booking
// @route   GET /api/bookings/packages/available
// @access  Public
exports.getAvailablePackages = asyncHandler(async (req, res) => {
  const { category, suitableFor } = req.query;

  const filter = { isActive: true };
  if (category) {
    filter.category = category;
  }
  if (suitableFor) {
    filter.suitableFor = suitableFor;
  }

  const packages = await Package.find(filter)
    .populate('testsIncluded', 'name description price')
    .sort({ popularityScore: -1, name: 1 });

  res.status(200).json({
    success: true,
    count: packages.length,
    data: packages
  });
});