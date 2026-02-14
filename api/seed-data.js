const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Test = require('./models/Test');
const Package = require('./models/Package');
const LabPartner = require('./models/LabPartner');

// Sample test data
const sampleTests = [
  {
    name: 'Complete Blood Count (CBC)',
    description: 'Comprehensive blood test including RBC, WBC, platelets count and hemoglobin levels',
    category: 'blood',
    price: 500,
    duration: '24 hours',
    preparation: 'Fasting required for 12 hours',
    isActive: true,
    parameters: [
      { name: 'Hemoglobin', unit: 'g/dL', normalRange: '12-16' },
      { name: 'WBC Count', unit: 'cells/μL', normalRange: '4000-11000' },
      { name: 'RBC Count', unit: 'millions/μL', normalRange: '4.5-5.5' },
      { name: 'Platelets', unit: 'thousands/μL', normalRange: '150-450' }
    ]
  },
  {
    name: 'Lipid Profile',
    description: 'Test for cholesterol levels including HDL, LDL, and triglycerides',
    category: 'blood',
    price: 800,
    duration: '24 hours',
    preparation: 'Fasting required for 12 hours',
    isActive: true,
    parameters: [
      { name: 'Total Cholesterol', unit: 'mg/dL', normalRange: '<200' },
      { name: 'HDL Cholesterol', unit: 'mg/dL', normalRange: '>40' },
      { name: 'LDL Cholesterol', unit: 'mg/dL', normalRange: '<100' },
      { name: 'Triglycerides', unit: 'mg/dL', normalRange: '<150' }
    ]
  },
  {
    name: 'Blood Sugar (Fasting)',
    description: 'Test for glucose levels in blood after fasting',
    category: 'blood',
    price: 200,
    duration: '4 hours',
    preparation: 'Fasting required for 8-10 hours',
    isActive: true,
    parameters: [
      { name: 'Glucose (Fasting)', unit: 'mg/dL', normalRange: '70-100' }
    ]
  },
  {
    name: 'Thyroid Function Test',
    description: 'Comprehensive thyroid panel including T3, T4, and TSH',
    category: 'blood',
    price: 1200,
    duration: '24 hours',
    preparation: 'No fasting required',
    isActive: true,
    parameters: [
      { name: 'TSH', unit: 'mIU/L', normalRange: '0.4-4.0' },
      { name: 'T3', unit: 'ng/dL', normalRange: '80-200' },
      { name: 'T4', unit: 'μg/dL', normalRange: '4.5-12.5' }
    ]
  },
  {
    name: 'Liver Function Test',
    description: 'Comprehensive liver panel including enzymes and proteins',
    category: 'blood',
    price: 900,
    duration: '24 hours',
    preparation: 'Fasting recommended',
    isActive: true,
    parameters: [
      { name: 'SGOT/AST', unit: 'U/L', normalRange: '10-40' },
      { name: 'SGPT/ALT', unit: 'U/L', normalRange: '7-56' },
      { name: 'Alkaline Phosphatase', unit: 'U/L', normalRange: '44-147' },
      { name: 'Bilirubin Total', unit: 'mg/dL', normalRange: '0.3-1.0' }
    ]
  },
  {
    name: 'Kidney Function Test',
    description: 'Test for kidney health including creatinine and BUN',
    category: 'blood',
    price: 600,
    duration: '24 hours',
    preparation: 'No special preparation',
    isActive: true,
    parameters: [
      { name: 'Creatinine', unit: 'mg/dL', normalRange: '0.6-1.3' },
      { name: 'BUN', unit: 'mg/dL', normalRange: '7-20' },
      { name: 'Uric Acid', unit: 'mg/dL', normalRange: '3.5-7.2' }
    ]
  },
  {
    name: 'Urine Routine & Microscopy',
    description: 'Complete urine analysis including microscopic examination',
    category: 'urine',
    price: 300,
    duration: '6 hours',
    preparation: 'Clean catch midstream sample',
    isActive: true,
    parameters: [
      { name: 'pH', unit: 'pH', normalRange: '4.5-8.0' },
      { name: 'Specific Gravity', unit: 'SG', normalRange: '1.003-1.035' },
      { name: 'Protein', unit: 'mg/dL', normalRange: '<150' },
      { name: 'Glucose', unit: 'mg/dL', normalRange: 'Negative' }
    ]
  },
  {
    name: 'Chest X-Ray',
    description: 'Radiographic examination of chest including lungs and heart',
    category: 'imaging',
    price: 1500,
    duration: '2 hours',
    preparation: 'Remove jewelry and metallic objects',
    isActive: true,
    parameters: [
      { name: 'Lung Fields', unit: 'Qualitative', normalRange: 'Clear' },
      { name: 'Heart Size', unit: 'Qualitative', normalRange: 'Normal' },
      { name: 'Diaphragm', unit: 'Qualitative', normalRange: 'Intact' }
    ]
  }
];

// Sample package data
const samplePackages = [
  {
    name: 'Basic Health Checkup',
    description: 'Essential health screening package for general wellness',
    category: 'health_checkup',
    price: 1500,
    originalPrice: 1800,
    testsIncluded: [
      { testName: 'Complete Blood Count (CBC)', included: true },
      { testName: 'Blood Sugar (Fasting)', included: true },
      { testName: 'Urine Routine & Microscopy', included: true }
    ],
    suitableFor: 'adults',
    popular: true,
    popularityScore: 5,
    isActive: true
  },
  {
    name: 'Comprehensive Health Checkup',
    description: 'Complete health screening including major organ functions',
    category: 'comprehensive',
    price: 3500,
    originalPrice: 4200,
    testsIncluded: [
      { testName: 'Complete Blood Count (CBC)', included: true },
      { testName: 'Lipid Profile', included: true },
      { testName: 'Blood Sugar (Fasting)', included: true },
      { testName: 'Liver Function Test', included: true },
      { testName: 'Kidney Function Test', included: true },
      { testName: 'Urine Routine & Microscopy', included: true }
    ],
    suitableFor: 'adults',
    popular: true,
    popularityScore: 5,
    isActive: true
  },
  {
    name: 'Cardiac Health Package',
    description: 'Specialized package for heart health assessment',
    category: 'cardiac',
    price: 4000,
    originalPrice: 4800,
    testsIncluded: [
      { testName: 'Lipid Profile', included: true },
      { testName: 'Blood Sugar (Fasting)', included: true },
      { testName: 'Thyroid Function Test', included: true },
      { testName: 'Chest X-Ray', included: true }
    ],
    suitableFor: 'adults',
    popular: false,
    popularityScore: 3,
    isActive: true
  },
  {
    name: 'Diabetes Care Package',
    description: 'Comprehensive diabetes monitoring package',
    category: 'diabetes',
    price: 2000,
    originalPrice: 2400,
    testsIncluded: [
      { testName: 'Blood Sugar (Fasting)', included: true },
      { testName: 'Lipid Profile', included: true },
      { testName: 'Kidney Function Test', included: true },
      { testName: 'Urine Routine & Microscopy', included: true }
    ],
    suitableFor: 'diabetics',
    popular: true,
    popularityScore: 4,
    isActive: true
  },
  {
    name: 'Women\'s Health Package',
    description: 'Specialized health screening for women',
    category: 'womens_health',
    price: 3000,
    originalPrice: 3600,
    testsIncluded: [
      { testName: 'Complete Blood Count (CBC)', included: true },
      { testName: 'Thyroid Function Test', included: true },
      { testName: 'Lipid Profile', included: true },
      { testName: 'Kidney Function Test', included: true }
    ],
    suitableFor: 'women',
    popular: false,
    popularityScore: 3,
    isActive: true
  }
];

// Sample lab data
const sampleLabs = [
  {
    name: 'Metro Diagnostic Center',
    email: 'info@metrodiagnostics.com',
    phone: '9876543210',
    licenseNumber: 'LAB2024001',
    address: {
      street: '123 Nehru Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001'
    },
    specialties: ['pathology', 'biochemistry', 'microbiology'],
    homeCollection: {
      available: true,
      radius: 10,
      charges: 100
    },
    isActive: true,
    isVerified: true
  },
  {
    name: 'Precision Lab Services',
    email: 'contact@precisionlab.com',
    phone: '9876543299',
    licenseNumber: 'LAB2024002',
    address: {
      street: '456 Gandhi Nagar',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110001'
    },
    specialties: ['pathology', 'molecular_diagnostics', 'histopathology'],
    homeCollection: {
      available: true,
      radius: 15,
      charges: 150
    },
    isActive: true,
    isVerified: true
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lab-platform');
    console.log('✅ Database connected');

    // Clear existing data
    await Test.deleteMany({});
    await Package.deleteMany({});
    await LabPartner.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Insert tests
    const insertedTests = await Test.insertMany(sampleTests);
    console.log(`✅ Inserted ${insertedTests.length} tests`);

    // Update package test references
    const testMap = {};
    insertedTests.forEach(test => {
      testMap[test.name] = test._id;
    });

    const updatedPackages = samplePackages.map(pkg => ({
      ...pkg,
      testsIncluded: pkg.testsIncluded.map(test => ({
        testName: test.testName,
        testId: testMap[test.testName],
        included: test.included
      }))
    }));

    // Insert packages
    const insertedPackages = await Package.insertMany(updatedPackages);
    console.log(`✅ Inserted ${insertedPackages.length} packages`);

    // Insert labs with createdBy reference
    const User = require('./models/User');
    const firstUser = await User.findOne();
    if (firstUser) {
      const labsWithCreator = sampleLabs.map(lab => ({
        ...lab,
        createdBy: firstUser._id
      }));
      
      const insertedLabs = await LabPartner.insertMany(labsWithCreator);
      console.log(`✅ Inserted ${insertedLabs.length} labs`);

      await Test.updateMany({}, { createdBy: firstUser._id });
      await Package.updateMany({}, { createdBy: firstUser._id });
      console.log('✅ Updated records with creator reference');
    } else {
      // Insert labs without createdBy if no user exists
      const insertedLabs = await LabPartner.insertMany(sampleLabs);
      console.log(`✅ Inserted ${insertedLabs.length} labs (without creator reference)`);
    }

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Tests: ${insertedTests.length}`);
    console.log(`   Packages: ${insertedPackages.length}`);
    console.log(`   Labs: ${insertedLabs ? insertedLabs.length : 0}`);
    
    console.log('\n🚀 Your UI should now be able to display:');
    console.log('   ✅ Test listings and details');
    console.log('   ✅ Package offerings');
    console.log('   ✅ Lab information');
    console.log('   ✅ Booking functionality');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🌱 Seeding process complete');
  }
}

seedDatabase();
