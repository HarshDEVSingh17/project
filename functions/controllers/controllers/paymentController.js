const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

// @desc    Get user payments
// @route   GET /api/payments
// @access  Private
const getPayments = async (req, res) => {
  try {
    const { status, paymentMethod, page = 1, limit = 10, startDate, endDate } = req.query;
    
    let query = { userId: req.user.id };
    
    if (status) {
      query.status = status;
    }
    
    if (paymentMethod) {
      query.paymentMethod = paymentMethod;
    }
    
    if (startDate || endDate) {
      query.createdDate = {};
      if (startDate) query.createdDate.$gte = new Date(startDate);
      if (endDate) query.createdDate.$lte = new Date(endDate);
    }

    const payments = await Payment.find(query)
      .populate('bookingId', 'bookingId')
      .sort({ createdDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(query);

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private
const getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('bookingId', 'bookingId totalAmount');

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    // Check if user owns this payment or is admin
    if (payment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this payment'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create payment
// @route   POST /api/payments
// @access  Private
const createPayment = async (req, res) => {
  try {
    const payment = await Payment.create({
      ...req.body,
      userId: req.user.id
    });

    const populatedPayment = await Payment.findById(payment._id)
      .populate('bookingId', 'bookingId');

    res.status(201).json({
      success: true,
      data: populatedPayment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update payment status
// @route   PATCH /api/payments/:id/status
// @access  Private/Admin
const updatePaymentStatus = async (req, res) => {
  try {
    const { status, gatewayResponse } = req.body;
    
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        ...(gatewayResponse && { 'paymentGateway.gatewayResponse': gatewayResponse }),
        ...(status === 'completed' && { completedDate: new Date() }),
        ...(status === 'processing' && { processedDate: new Date() })
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Process refund
// @route   POST /api/payments/:id/refund
// @access  Private/Admin
const processRefund = async (req, res) => {
  try {
    const { amount, reason } = req.body;
    
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Only completed payments can be refunded'
      });
    }

    payment.refund = {
      amount: amount || payment.amount,
      reason,
      status: 'processing',
      refundDate: new Date(),
      processedBy: req.user.id
    };

    payment.status = amount < payment.amount ? 'partially_refunded' : 'refunded';

    await payment.save();

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get payment statistics
// @route   GET /api/payments/stats
// @access  Private
const getPaymentStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = await Payment.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    const totalPayments = await Payment.countDocuments({ userId });
    const totalSpent = await Payment.aggregate([
      { $match: { userId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalPayments,
        totalSpent: totalSpent[0]?.total || 0,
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

// @desc    Get all payments (Admin)
// @route   GET /api/payments/admin/all
// @access  Private/Admin
const getAllPayments = async (req, res) => {
  try {
    const { status, paymentMethod, page = 1, limit = 20, startDate, endDate } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (paymentMethod) {
      query.paymentMethod = paymentMethod;
    }
    
    if (startDate || endDate) {
      query.createdDate = {};
      if (startDate) query.createdDate.$gte = new Date(startDate);
      if (endDate) query.createdDate.$lte = new Date(endDate);
    }

    const payments = await Payment.find(query)
      .populate('userId', 'name email')
      .populate('bookingId', 'bookingId')
      .sort({ createdDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(query);

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get revenue statistics (Admin)
// @route   GET /api/payments/admin/revenue
// @access  Private/Admin
const getRevenueStats = async (req, res) => {
  try {
    const { startDate, endDate, period = 'monthly' } = req.query;
    
    let matchStage = { status: 'completed' };
    if (startDate || endDate) {
      matchStage.completedDate = {};
      if (startDate) matchStage.completedDate.$gte = new Date(startDate);
      if (endDate) matchStage.completedDate.$lte = new Date(endDate);
    }

    const groupStage = period === 'daily' ? 
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$completedDate" } }, revenue: { $sum: "$amount" }, count: { $sum: 1 } } } :
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$completedDate" } }, revenue: { $sum: "$amount" }, count: { $sum: 1 } } };

    const revenueStats = await Payment.aggregate([
      { $match: matchStage },
      groupStage,
      { $sort: { _id: 1 } }
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: matchStage },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalRevenue: totalRevenue[0]?.total || 0,
        totalTransactions: totalRevenue[0]?.count || 0,
        revenueByPeriod: revenueStats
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
  getPayments,
  getPayment,
  createPayment,
  updatePaymentStatus,
  processRefund,
  getPaymentStats,
  getAllPayments,
  getRevenueStats
};
