const mongoose = require('mongoose');
const crypto = require('crypto');

// Enum definitions for better type safety
const GENDER_TYPES = ['male', 'female', 'other', 'prefer_not_to_say'];
const BOOKING_STATUS = ['pending', 'confirmed', 'sample_collected', 'completed', 'cancelled'];
const TEST_TYPES = ['individual', 'package'];

// Sub-schema for individual tests
const testItemSchema = new mongoose.Schema({
  testId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  testName: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

// Sub-schema for prescription files
const prescriptionSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    enum: ['image/png', 'image/jpeg', 'image/jpg'],
    required: true
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  // Hash for file integrity verification
  fileHash: {
    type: String,
    required: true
  }
}, { _id: false });

// Main Booking Schema
const bookingSchema = new mongoose.Schema({
  // User Reference
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // Booking ID (custom readable format)
  bookingId: {
    type: String,
    unique: true,
    required: true,
    // Generate a default booking ID so validation passes
    default: function () {
      const date = new Date();
      const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
      const randomStr = crypto.randomBytes(2).toString('hex').toUpperCase();
      return `BK-${dateStr}-${randomStr}`;
    }
  },

  // Personal Information
  userName: {
    type: String,
    required: [true, 'Username is required'],
    trim: true,
    minlength: [2, 'Username must be at least 2 characters'],
    maxlength: [50, 'Username cannot exceed 50 characters']
  },

  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [3, 'Full name must be at least 3 characters'],
    maxlength: [100, 'Full name cannot exceed 100 characters']
  },

  mobileNumber: {
    type: String,
    required: [true, 'Mobile number is required'],
    trim: true,
    validate: {
      validator: function(v) {
        // Indian mobile number validation (10 digits)
        return /^[6-9]\d{9}$/.test(v);
      },
      message: 'Please enter a valid 10-digit mobile number'
    }
  },

  // Encrypted mobile for additional security
  encryptedMobile: {
    type: String,
    select: false
  },

  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: {
      values: GENDER_TYPES,
      message: 'Gender must be male, female, other, or prefer_not_to_say'
    },
    lowercase: true
  },

  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [1, 'Age must be at least 1'],
    max: [150, 'Age cannot exceed 150']
  },

  // Address Information
  address: {
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true,
      maxlength: [200, 'Street address cannot exceed 200 characters']
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [50, 'City name cannot exceed 50 characters']
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: [50, 'State name cannot exceed 50 characters']
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      validate: {
        validator: function(v) {
          return /^\d{6}$/.test(v);
        },
        message: 'Please enter a valid 6-digit pincode'
      }
    },
    landmark: {
      type: String,
      trim: true,
      maxlength: [100, 'Landmark cannot exceed 100 characters']
    }
  },

  // Test Selection
  testType: {
    type: String,
    required: [true, 'Test type is required'],
    enum: {
      values: TEST_TYPES,
      message: 'Test type must be individual or package'
    }
  },

  // For individual tests
  selectedTests: {
    type: [testItemSchema],
    validate: {
      validator: function(tests) {
        if (this.testType === 'individual') {
          return tests && tests.length > 0;
        }
        return true;
      },
      message: 'At least one test must be selected for individual bookings'
    }
  },

  // For package
  selectedPackage: {
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package'
    },
    packageName: String,
    price: Number,
    testsIncluded: [String]
  },

  // Prescription
  prescription: {
    type: prescriptionSchema,
    default: null
  },

  // Booking Details
  bookingStatus: {
    type: String,
    enum: BOOKING_STATUS,
    default: 'pending',
    index: true
  },

  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },

  preferredDate: {
    type: Date,
    required: [true, 'Preferred collection date is required'],
    validate: {
      validator: function(date) {
        return date >= new Date();
      },
      message: 'Preferred date must be in the future'
    }
  },

  preferredTimeSlot: {
    type: String,
    required: [true, 'Preferred time slot is required'],
    enum: ['morning', 'afternoon', 'evening']
  },

  // Payment Information (reference only, actual payment handled separately)
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },

  paymentId: {
    type: String,
    trim: true
  },

  // Additional Notes
  specialInstructions: {
    type: String,
    trim: true,
    maxlength: [500, 'Special instructions cannot exceed 500 characters']
  },

  // Audit Fields
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },

  cancelledAt: Date,
  cancellationReason: String,

  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ bookingId: 1 }, { unique: true });
bookingSchema.index({ mobileNumber: 1 });
bookingSchema.index({ 'address.pincode': 1 });

// Virtual for full address
bookingSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  return `${addr.street}, ${addr.city}, ${addr.state} - ${addr.pincode}${addr.landmark ? ', Near ' + addr.landmark : ''}`;
});

// Pre-save middleware to generate booking ID
bookingSchema.pre('save', async function(next) {
  if (this.isNew) {
    // Generate unique booking ID: BK-YYYYMMDD-XXXX
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const randomStr = crypto.randomBytes(2).toString('hex').toUpperCase();
    this.bookingId = `BK-${dateStr}-${randomStr}`;
    
    // Encrypt mobile number for additional security
    if (this.mobileNumber && !this.encryptedMobile) {
      this.encryptedMobile = this.encryptMobile(this.mobileNumber);
    }
  }
  next();
});

// Method to encrypt mobile number (you should use environment variable for key)
bookingSchema.methods.encryptMobile = function(mobile) {
  const algorithm = 'aes-256-cbc';
  const key = process.env.ENCRYPTION_KEY || crypto.randomBytes(32);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(mobile, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
};

// Method to mask mobile number for display
bookingSchema.methods.getMaskedMobile = function() {
  if (!this.mobileNumber) return '';
  return this.mobileNumber.replace(/(\d{2})(\d{4})(\d{4})/, '$1****$3');
};

// Static method to get bookings with filters
bookingSchema.statics.getBookings = function(filters = {}, options = {}) {
  const query = this.find(filters);
  
  if (options.sort) query.sort(options.sort);
  if (options.limit) query.limit(options.limit);
  if (options.skip) query.skip(options.skip);
  if (options.populate) query.populate(options.populate);
  
  return query;
};

// Instance method to cancel booking
bookingSchema.methods.cancelBooking = function(reason, userId) {
  this.bookingStatus = 'cancelled';
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  this.lastModifiedBy = userId;
  return this.save();
};

// Instance method to sanitize output (remove sensitive data)
bookingSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.encryptedMobile;
  obj.mobileNumber = this.getMaskedMobile();
  return obj;
};

// Pre-find middleware to exclude inactive bookings by default
bookingSchema.pre(/^find/, function(next) {
  if (!this.getQuery().includeInactive) {
    this.find({ isActive: { $ne: false } });
  }
  next();
});

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;