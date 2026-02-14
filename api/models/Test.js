const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  testCode: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  testName: {
    type: String,
    required: true,
    trim: true
  },

  testType: {
    type: String,
    enum: ['GRP', 'INV'],
    required: true
  },

  method: {
    type: String,
    required: true
  },

  sampleQuantity: {
    type: String,
    required: true
  },

  fastingRequired: {
    type: Boolean,
    default: false
  },

  NABL: {
    type: Boolean,
    default: false
  },

  testScheduleDays: [{
    type: String,
    enum: ['MO','TU','WE','TH','FR','SA','SU']
  }],

  reportedOn: {
    type: String
  },

  price: {
    type: Number,
    required: true
  },

  sampleGuideline: {
    type: String
  }

}, { timestamps: true });

testSchema.index({ testCode: 1 }, { unique: true });
testSchema.index({ testType: 1 });
testSchema.index({ testName: 1 });

module.exports = mongoose.model('Test', testSchema);