const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'booking_confirmation',
      'booking_reminder',
      'sample_collection',
      'report_ready',
      'payment_confirmation',
      'payment_failed',
      'appointment_reminder',
      'promotional',
      'system_update',
      'lab_update',
      'test_result',
      'critical_value',
      'referral_bonus',
      'membership_expiry',
      'offer'
    ]
  },
  title: {
    type: String,
    required: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  message: {
    type: String,
    required: true,
    maxlength: [500, 'Message cannot exceed 500 characters']
  },
  data: {
    // Additional data related to the notification
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'Report' },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test' },
    labId: { type: mongoose.Schema.Types.ObjectId, ref: 'LabPartner' },
    url: String,
    actionRequired: { type: Boolean, default: false },
    actionText: String,
    actionUrl: String,
    metadata: mongoose.Schema.Types.Mixed
  },
  channels: {
    inApp: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      read: { type: Boolean, default: false },
      readAt: Date
    },
    email: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      delivered: { type: Boolean, default: false },
      deliveredAt: Date,
      opened: { type: Boolean, default: false },
      openedAt: Date,
      clicked: { type: Boolean, default: false },
      clickedAt: Date,
      emailAddress: String,
      template: String
    },
    sms: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      delivered: { type: Boolean, default: false },
      deliveredAt: Date,
      phoneNumber: String,
      message: String
    },
    whatsapp: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      delivered: { type: Boolean, default: false },
      deliveredAt: Date,
      read: { type: Boolean, default: false },
      readAt: Date,
      phoneNumber: String,
      templateName: String
    },
    push: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      delivered: { type: Boolean, default: false },
      deliveredAt: Date,
      opened: { type: Boolean, default: false },
      openedAt: Date,
      deviceToken: String
    }
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['transactional', 'promotional', 'informational', 'alert'],
    default: 'informational'
  },
  scheduledFor: Date,
  expiresAt: Date,
  retryCount: { type: Number, default: 0 },
  maxRetries: { type: Number, default: 3 },
  lastError: String,
  status: {
    type: String,
    enum: ['pending', 'processing', 'sent', 'delivered', 'failed', 'expired'],
    default: 'pending'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  sentBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ type: 1, status: 1 });
notificationSchema.index({ scheduledFor: 1 });
notificationSchema.index({ expiresAt: 1 });
notificationSchema.index({ priority: 1, status: 1 });

// Virtual for overall delivery status
notificationSchema.virtual('isDelivered').get(function() {
  return this.status === 'delivered' || 
         (this.channels.inApp.read && this.channels.email.delivered) ||
         (this.channels.sms.delivered) ||
         (this.channels.whatsapp.delivered);
});

// Virtual for any channel sent
notificationSchema.virtual('anyChannelSent').get(function() {
  return this.channels.inApp.sent ||
         this.channels.email.sent ||
         this.channels.sms.sent ||
         this.channels.whatsapp.sent ||
         this.channels.push.sent;
});

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  // Set expiration if not provided (30 days from creation)
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

module.exports = mongoose.model('Notification', notificationSchema);
