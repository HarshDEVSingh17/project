const User = require('../models/User');
const Booking = require('../models/Booking');
const asyncHandler = require('express-async-handler');

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, sort = '-createdAt', search, role, isActive } = req.query;

  const filter = {};
  
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { mobileNumber: { $regex: search, $options: 'i' } }
    ];
  }

  if (role) {
    filter.role = role;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === 'true';
  }

  const skip = (page - 1) * limit;

  const users = await User.find(filter)
    .select('-password')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await User.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: users
  });
});

// @desc    Get single user by ID (Admin)
// @route   GET /api/admin/users/:id
// @access  Private/Admin
exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Update user (Admin)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Prevent admin from changing their own role accidentally
  if (req.params.id === req.user._id.toString() && req.body.role && req.body.role !== 'admin') {
    res.status(400);
    throw new Error('Cannot change your own admin role');
  }

  // Update allowed fields
  const allowedUpdates = ['name', 'email', 'mobileNumber', 'role', 'isActive'];
  
  allowedUpdates.forEach(field => {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  });

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: user
  });
});

// @desc    Delete user (Admin)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Prevent admin from deleting themselves
  if (req.params.id === req.user._id.toString()) {
    res.status(400);
    throw new Error('Cannot delete your own account');
  }

  await user.remove();

  res.status(200).json({
    success: true,
    message: 'User deleted successfully'
  });
});

// @desc    Get user statistics (Admin)
// @route   GET /api/admin/users/stats
// @access  Private/Admin
exports.getUserStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const adminUsers = await User.countDocuments({ role: 'admin' });
  const regularUsers = await User.countDocuments({ role: 'user' });

  // Recent users (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      adminUsers,
      regularUsers,
      recentUsers
    }
  });
});

// @desc    Get all bookings for a specific user (Admin)
// @route   GET /api/admin/users/:userId/bookings
// @access  Private/Admin
exports.getUserBookings = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { status, page = 1, limit = 10, sort = '-createdAt' } = req.query;

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const filter = { userId };

  if (status) {
    filter.bookingStatus = status;
  }

  const skip = (page - 1) * limit;

  const bookings = await Booking.find(filter)
    .populate('selectedTests.testId', 'name category')
    .populate('selectedPackage.packageId', 'name description')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Booking.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: bookings.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: bookings,
    userInfo: {
      id: user._id,
      name: user.name,
      email: user.email,
      mobileNumber: user.mobileNumber
    }
  });
});

// @desc    Get all bookings with user details (Admin)
// @route   GET /api/admin/bookings
// @access  Private/Admin
exports.getAllBookingsWithUsers = asyncHandler(async (req, res) => {
  const { 
    status, 
    page = 1, 
    limit = 20, 
    sort = '-createdAt', 
    search,
    dateFrom,
    dateTo,
    userId 
  } = req.query;

  const filter = {};

  if (status) {
    filter.bookingStatus = status;
  }

  if (userId) {
    filter.userId = userId;
  }

  if (search) {
    filter.$or = [
      { bookingId: { $regex: search, $options: 'i' } },
      { fullName: { $regex: search, $options: 'i' } },
      { mobileNumber: { $regex: search, $options: 'i' } }
    ];
  }

  // Date range filter
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) {
      filter.createdAt.$gte = new Date(dateFrom);
    }
    if (dateTo) {
      filter.createdAt.$lte = new Date(dateTo);
    }
  }

  const skip = (page - 1) * limit;

  const bookings = await Booking.find(filter)
    .populate('userId', 'name email mobileNumber role')
    .populate('selectedTests.testId', 'name category')
    .populate('selectedPackage.packageId', 'name description')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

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

// @desc    Get booking statistics (Admin)
// @route   GET /api/admin/bookings/stats
// @access  Private/Admin
exports.getBookingStats = asyncHandler(async (req, res) => {
  const { dateFrom, dateTo } = req.query;

  const matchStage = {};
  if (dateFrom || dateTo) {
    matchStage.createdAt = {};
    if (dateFrom) {
      matchStage.createdAt.$gte = new Date(dateFrom);
    }
    if (dateTo) {
      matchStage.createdAt.$lte = new Date(dateTo);
    }
  }

  // Status breakdown
  const statusStats = await Booking.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$bookingStatus',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' }
      }
    }
  ]);

  // Test type breakdown
  const testTypeStats = await Booking.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$testType',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' }
      }
    }
  ]);

  // Total bookings and revenue
  const totalStats = await Booking.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
        averageAmount: { $avg: '$totalAmount' }
      }
    }
  ]);

  // Recent bookings (last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentBookings = await Booking.countDocuments({ 
    createdAt: { $gte: sevenDaysAgo } 
  });

  res.status(200).json({
    success: true,
    data: {
      statusBreakdown: statusStats,
      testTypeBreakdown: testTypeStats,
      overview: totalStats[0] || { totalBookings: 0, totalRevenue: 0, averageAmount: 0 },
      recentBookings
    }
  });
});

// @desc    Update booking status (Admin)
// @route   PATCH /api/admin/bookings/:id/status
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

// @desc    Get dashboard overview (Admin)
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardOverview = asyncHandler(async (req, res) => {
  // Get counts
  const totalUsers = await User.countDocuments();
  const totalBookings = await Booking.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const pendingBookings = await Booking.countDocuments({ bookingStatus: 'pending' });

  // Get recent data
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
  const recentBookings = await Booking.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

  // Get revenue
  const totalRevenue = await Booking.aggregate([
    { $match: { bookingStatus: { $in: ['completed', 'sample_collected'] } } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
        recent: recentUsers
      },
      bookings: {
        total: totalBookings,
        pending: pendingBookings,
        recent: recentBookings
      },
      revenue: totalRevenue[0]?.total || 0
    }
  });
});
