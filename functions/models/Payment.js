const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  paymentId: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'PAY' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
    }
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR',
    enum: ['INR', 'USD', 'EUR', 'GBP']
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['credit_card', 'debit_card', 'net_banking', 'upi', 'wallet', 'cash', 'insurance']
  },
  paymentDetails: {
    // For card payments
    cardType: String, // visa, mastercard, etc.
    last4Digits: String,
    cardHolderName: String,
    
    // For UPI
    upiId: String,
    
    // For Net Banking
    bankName: String,
    transactionId: String,
    
    // For Wallet
    walletProvider: String, // paytm, phonepe, etc.
    walletNumber: String,
    
    // For Insurance
    insuranceProvider: String,
    policyNumber: String,
    claimNumber: String,
    approvalCode: String
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  paymentGateway: {
    provider: String, // razorpay, stripe, paypal, etc.
    transactionId: String,
    gatewayResponse: mongoose.Schema.Types.Mixed,
    refundId: String
  },
  billingAddress: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'India' }
    }
  },
  discounts: [{
    type: {
      type: String,
      enum: ['promo_code', 'membership', 'corporate', 'senior_citizen', 'bulk']
    },
    code: String,
    description: String,
    amount: Number,
    percentage: Number
  }],
  taxes: [{
    name: String,
    percentage: Number,
    amount: Number
  }],
  breakdown: {
    tests: { type: Number, default: 0 },
    packages: { type: Number, default: 0 },
    homeCollection: { type: Number, default: 0 },
    convenience: { type: Number, default: 0 },
    subtotal: { type: Number, default: 0 },
    discountTotal: { type: Number, default: 0 },
    taxTotal: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  refund: {
    amount: { type: Number, default: 0 },
    reason: String,
    status: {
      type: String,
      enum: ['none', 'requested', 'processing', 'completed', 'rejected'],
      default: 'none'
    },
    refundDate: Date,
    refundId: String,
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  installment: {
    isInstallment: { type: Boolean, default: false },
    totalInstallments: Number,
    currentInstallment: Number,
    installmentAmount: Number,
    nextDueDate: Date
  },
  receipts: [{
    type: { type: String, enum: ['invoice', 'receipt', 'refund_receipt'] },
    url: String,
    generatedAt: { type: Date, default: Date.now },
    sentVia: [String] // email, sms, whatsapp
  }],
  notes: String,
  internalNotes: String,
  createdDate: { type: Date, default: Date.now },
  processedDate: Date,
  completedDate: Date
}, {
  timestamps: true
});

// Indexes
paymentSchema.index({ paymentId: 1 });
paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ createdDate: -1 });
paymentSchema.index({ 'paymentGateway.transactionId': 1 });

// Virtual for payment completion
paymentSchema.virtual('isCompleted').get(function() {
  return this.status === 'completed';
});

// Pre-save middleware
paymentSchema.pre('save', function(next) {
  if (this.status === 'completed' && !this.completedDate) {
    this.completedDate = new Date();
  }
  if (this.status === 'processing' && !this.processedDate) {
    this.processedDate = new Date();
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
