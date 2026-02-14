const mongoose = require('mongoose');

const sampleCollectionSchema = new mongoose.Schema({
  collectionId: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'SMP' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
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
  collectionType: {
    type: String,
    required: true,
    enum: ['home_collection', 'lab_visit', 'camp', 'corporate']
  },
  patientInfo: {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    phone: { type: String, required: true },
    email: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      landmark: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    }
  },
  collectionAddress: {
    // For home collection
    sameAsPatient: { type: Boolean, default: true },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      landmark: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    },
    contactPerson: String,
    contactPhone: String,
    specialInstructions: String
  },
  scheduledSlot: {
    date: { type: Date, required: true },
    startTime: { type: String, required: true }, // HH:MM format
    endTime: { type: String, required: true },   // HH:MM format
    timezone: { type: String, default: 'Asia/Kolkata' }
  },
  actualCollectionTime: {
    date: Date,
    startTime: String,
    endTime: String,
    technicianArrivalTime: Date,
    collectionStartTime: Date,
    collectionEndTime: Date
  },
  tests: [{
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test',
      required: true
    },
    testName: { type: String, required: true },
    category: String,
    sampleTypes: [{
      type: {
        type: String,
        enum: ['blood', 'urine', 'stool', 'saliva', 'swab', 'tissue', 'sputum', 'semen', 'other'],
        required: true
      },
      container: String,
      volume: String,
      preservation: String,
      temperature: String,
      fastingRequired: { type: Boolean, default: false },
      fastingHours: Number,
      specialInstructions: String,
      collected: { type: Boolean, default: false },
      collectedAt: Date,
      collectedBy: String,
      quality: {
        type: String,
        enum: ['good', 'fair', 'poor', 'insufficient'],
        default: 'good'
      },
      rejectionReason: String
    }]
  }],
  phlebotomist: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    employeeId: String,
    certification: String,
    experience: Number,
    photo: String,
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 }
    }
  },
  status: {
    type: String,
    enum: ['scheduled', 'assigned', 'in_transit', 'in_progress', 'collected', 'delivered_to_lab', 'cancelled', 'rescheduled'],
    default: 'scheduled'
  },
  tracking: {
    technicianLocation: {
      latitude: Number,
      longitude: Number,
      lastUpdated: Date
    },
    estimatedArrival: Date,
    statusUpdates: [{
      status: String,
      timestamp: { type: Date, default: Date.now },
      note: String,
      updatedBy: String
    }]
  },
  payment: {
    collectionFee: { type: Number, default: 0 },
    paymentMethod: {
      type: String,
      enum: ['cash', 'online', 'included_in_booking'],
      default: 'included_in_booking'
    },
    paid: { type: Boolean, default: false },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' }
  },
  documents: [{
    type: {
      type: String,
      enum: ['prescription', 'id_proof', 'medical_record', 'consent_form', 'other']
    },
    url: String,
    fileName: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  feedback: {
    patientRating: { type: Number, min: 1, max: 5 },
    patientComments: String,
    technicianRating: { type: Number, min: 1, max: 5 },
    technicianComments: String,
    submittedAt: Date
  },
  issues: [{
    type: {
      type: String,
      enum: ['patient_not_available', 'address_not_found', 'sample_rejection', 'equipment_failure', 'traffic_delay', 'other']
    },
    description: String,
    reportedAt: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false },
    resolvedAt: Date,
    resolution: String
  }],
  notes: String,
  internalNotes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
sampleCollectionSchema.index({ collectionId: 1 });
sampleCollectionSchema.index({ bookingId: 1 });
sampleCollectionSchema.index({ userId: 1 });
sampleCollectionSchema.index({ labId: 1 });
sampleCollectionSchema.index({ status: 1 });
sampleCollectionSchema.index({ 'scheduledSlot.date': 1 });
sampleCollectionSchema.index({ 'phlebotomist.phone': 1 });

// Virtual for collection completion
sampleCollectionSchema.virtual('isCompleted').get(function() {
  return ['delivered_to_lab', 'cancelled'].includes(this.status);
});

// Virtual for collection in progress
sampleCollectionSchema.virtual('isInProgress').get(function() {
  return ['assigned', 'in_transit', 'in_progress', 'collected'].includes(this.status);
});

// Pre-save middleware
sampleCollectionSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.lastModifiedBy = this.createdBy; // This should be updated in controllers
  }
  next();
});

module.exports = mongoose.model('SampleCollection', sampleCollectionSchema);
