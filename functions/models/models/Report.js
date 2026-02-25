const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'RPT' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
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
  labId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LabPartner',
    required: true
  },
  tests: [{
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test',
      required: true
    },
    testName: { type: String, required: true },
    parameters: [{
      name: { type: String, required: true },
      value: { type: String, required: true },
      unit: String,
      normalRange: {
        min: Number,
        max: Number,
        text: String
      },
      status: {
        type: String,
        enum: ['normal', 'low', 'high', 'critical', 'pending'],
        default: 'pending'
      },
      remarks: String
    }],
    conclusion: String,
    technicianNotes: String
  }],
  patientInfo: {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    referringDoctor: String,
    clinicalHistory: String
  },
  sampleInfo: {
    sampleId: String,
    collectionDate: { type: Date, required: true },
    receivedDate: Date,
    testingDate: Date,
    completionDate: Date
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'verified', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['routine', 'urgent', 'stat'],
    default: 'routine'
  },
  reportType: {
    type: String,
    enum: ['preliminary', 'final', 'addendum'],
    default: 'final'
  },
  pathologist: {
    name: { type: String, required: true },
    registrationNumber: String,
    signature: String,
    verificationDate: Date
  },
  technician: {
    name: String,
    signature: String
  },
  attachments: [{
    type: { type: String, enum: ['chart', 'image', 'document'] },
    url: String,
    description: String,
    uploadDate: { type: Date, default: Date.now }
  }],
  criticalValues: [{
    testName: String,
    parameterName: String,
    value: String,
    normalRange: String,
    notifiedAt: Date,
    notifiedTo: [String], // phone numbers or emails
    acknowledged: { type: Boolean, default: false }
  }],
  qualityControl: {
    controlNumber: String,
    results: String,
    acceptable: { type: Boolean, default: true }
  },
  comments: [{
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comment: String,
    timestamp: { type: Date, default: Date.now },
    isInternal: { type: Boolean, default: false }
  }],
  delivery: {
    email: { sent: { type: Boolean, default: false }, sentAt: Date, emailAddress: String },
    sms: { sent: { type: Boolean, default: false }, sentAt: Date, phoneNumber: String },
    whatsapp: { sent: { type: Boolean, default: false }, sentAt: Date, phoneNumber: String },
    patientPortal: { available: { type: Boolean, default: true }, viewedAt: Date }
  },
  isAbnormal: { type: Boolean, default: false },
  requiresFollowUp: { type: Boolean, default: false },
  followUpDate: Date,
  createdDate: { type: Date, default: Date.now },
  lastModified: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Indexes
reportSchema.index({ reportId: 1 });
reportSchema.index({ bookingId: 1 });
reportSchema.index({ userId: 1 });
reportSchema.index({ labId: 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ 'sampleInfo.completionDate': -1 });
reportSchema.index({ isAbnormal: 1, requiresFollowUp: 1 });

// Virtual for report completion percentage
reportSchema.virtual('completionPercentage').get(function() {
  if (this.status === 'completed' || this.status === 'verified') return 100;
  if (this.status === 'in_progress') return 50;
  return 0;
});

// Pre-save middleware
reportSchema.pre('save', function(next) {
  this.lastModified = new Date();
  
  // Check if any test has abnormal values
  this.isAbnormal = this.tests.some(test => 
    test.parameters.some(param => param.status !== 'normal')
  );
  
  next();
});

module.exports = mongoose.model('Report', reportSchema);
