const mongoose = require('mongoose');

const labPartnerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Lab name is required'],
    trim: true,
    maxlength: [100, 'Lab name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, default: 'India' }
  },
  coordinates: {
    latitude: { type: Number },
    longitude: { type: Number }
  },
  licenseNumber: {
    type: String,
    required: [true, 'License number is required'],
    unique: true
  },
  accreditation: [{
    name: String,
    number: String,
    validUntil: Date
  }],
  specialties: [{
    type: String,
    enum: [
      'pathology',
      'biochemistry',
      'microbiology',
      'hematology',
      'immunology',
      'molecular_diagnostics',
      'cytogenetics',
      'histopathology',
      'radiology',
      'cardiology'
    ]
  }],
  facilities: [{
    type: String,
    enum: [
      'x_ray',
      'ultrasound',
      'ct_scan',
      'mri',
      'ecg',
      'eeg',
      'stress_test',
      'echocardiogram',
      'pulmonary_function',
      'endoscopy',
      'colonoscopy'
    ]
  }],
  operatingHours: {
    monday: { open: String, close: String, closed: { type: Boolean, default: false } },
    tuesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    wednesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    thursday: { open: String, close: String, closed: { type: Boolean, default: false } },
    friday: { open: String, close: String, closed: { type: Boolean, default: false } },
    saturday: { open: String, close: String, closed: { type: Boolean, default: false } },
    sunday: { open: String, close: String, closed: { type: Boolean, default: true } }
  },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  reviews: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    date: { type: Date, default: Date.now }
  }],
  homeCollection: {
    available: { type: Boolean, default: false },
    radius: { type: Number }, // in km
    charges: { type: Number, default: 0 }
  },
  reports: {
    digitalDelivery: { type: Boolean, default: true },
    emailDelivery: { type: Boolean, default: true },
    whatsappDelivery: { type: Boolean, default: false },
    hardCopyAvailable: { type: Boolean, default: true }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDate: Date,
  logo: String,
  images: [String],
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  website: String,
  establishedYear: Number,
  numberOfBranches: Number,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for search functionality
labPartnerSchema.index({ name: 'text', specialties: 'text', 'address.city': 'text' });
labPartnerSchema.index({ 'address.city': 1, isActive: 1 });
labPartnerSchema.index({ specialties: 1 });
labPartnerSchema.index({ rating: 1 });

// Virtual for full address
labPartnerSchema.virtual('fullAddress').get(function() {
  return `${this.address.street}, ${this.address.city}, ${this.address.state} ${this.address.zipCode}`;
});

module.exports = mongoose.model('LabPartner', labPartnerSchema);
