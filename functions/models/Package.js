const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Package name is required'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Package description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  testsIncluded: [{
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test',
      required: true
    },
    testName: String,
    included: {
      type: Boolean,
      default: true
    }
  }],
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  originalPrice: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  category: {
    type: String,
    required: true,
    enum: ['comprehensive', 'preventive', 'specialized', 'wellness', 'health_checkup', 'cardiac', 'diabetes', 'womens_health']
  },
  suitableFor: {
    type: String,
    enum: ['all', 'men', 'women', 'senior', 'children', 'adults', 'diabetics']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  preparationInstructions: String,
  popularityScore: {
    type: Number,
    default: 0
  },
  popular: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Calculate discount percentage
packageSchema.pre('save', function(next) {
  if (this.originalPrice && this.price) {
    this.discount = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  next();
});

packageSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model('Package', packageSchema);