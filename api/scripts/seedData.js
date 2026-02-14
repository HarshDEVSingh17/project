const mongoose = require('mongoose');
const Product = require('../models/product');
const User = require('../models/user');
require('dotenv').config();

// Sample diagnostic data
const dummyProducts = [
  // Diagnostic Tests
  {
    name: 'Complete Blood Count (CBC)',
    description: 'Complete analysis of blood cells including RBC, WBC, platelets, and hemoglobin levels',
    price: 299,
    originalPrice: 499,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: true,
    tags: ['blood test', 'complete health', 'routine checkup'],
    specifications: {
      includes: 'RBC, WBC, Hemoglobin, Platelet Count',
      preparation: 'No special preparation needed',
      reportTime: '6-12 Hours'
    },
    images: ['cbc-test.jpg'],
    isActive: true
  },
  {
    name: 'Lipid Profile (Complete)',
    description: 'Comprehensive cholesterol test to check heart disease risk and overall cardiovascular health',
    price: 499,
    originalPrice: 799,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: true,
    tags: ['cholesterol', 'heart health', 'cardiac'],
    specifications: {
      includes: 'Total Cholesterol, HDL, LDL, Triglycerides, VLDL',
      preparation: 'Fasting for 10-12 hours required. Only water allowed',
      reportTime: '24 Hours'
    },
    images: ['lipid-profile.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Thyroid Profile (T3, T4, TSH)',
    description: 'Complete thyroid function test to detect thyroid disorders like hypothyroidism or hyperthyroidism',
    price: 599,
    originalPrice: 999,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: true,
    tags: ['thyroid', 'hormone', 'metabolism'],
    specifications: {
      includes: 'T3, T4, TSH levels',
      preparation: 'No fasting required. Take medicines as prescribed',
      reportTime: '24 Hours'
    },
    images: ['thyroid-test.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'HbA1c (Glycated Hemoglobin)',
    description: 'Measures average blood sugar levels over past 2-3 months. Essential for diabetes management',
    price: 399,
    originalPrice: 649,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: false,
    tags: ['diabetes', 'blood sugar', 'glucose'],
    specifications: {
      includes: 'HbA1c percentage',
      preparation: 'No fasting needed. Can be done anytime',
      reportTime: '24-48 Hours'
    },
    images: ['hba1c-test.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Liver Function Test (LFT)',
    description: 'Comprehensive liver health assessment to detect liver diseases, fatty liver, or hepatitis',
    price: 549,
    originalPrice: 899,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: false,
    tags: ['liver', 'organ function', 'hepatitis'],
    specifications: {
      includes: 'SGOT, SGPT, Bilirubin, ALP, Protein levels',
      preparation: 'Fasting 10-12 hours required. Avoid alcohol 24 hours before test',
      reportTime: '24 Hours'
    },
    images: ['liver-function.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Kidney Function Test (KFT)',
    description: 'Complete kidney function analysis to detect kidney disease or infections',
    price: 549,
    originalPrice: 849,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: false,
    tags: ['kidney', 'renal', 'organ function'],
    specifications: {
      includes: 'Creatinine, Urea, BUN, Uric Acid',
      preparation: 'No fasting required. Maintain normal water intake',
      reportTime: '24 Hours'
    },
    images: ['kidney-function.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Vitamin D (25-OH) Total',
    description: 'Vitamin D deficiency is common in India. Check your levels for bone health and immunity',
    price: 899,
    originalPrice: 1499,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: true,
    tags: ['vitamin', 'bone health', 'immunity'],
    specifications: {
      includes: 'Vitamin D2 and D3 levels',
      preparation: 'No special preparation needed',
      reportTime: '48 Hours'
    },
    images: ['vitamin-d-test.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Vitamin B12',
    description: 'Essential for nerve function, energy, and blood cell formation. Common deficiency in vegetarians',
    price: 699,
    originalPrice: 1099,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: false,
    tags: ['vitamin', 'nerve', 'energy'],
    specifications: {
      includes: 'Serum B12 levels',
      preparation: 'Avoid B12 supplements 24 hours before test',
      reportTime: '48 Hours'
    },
    images: ['vitamin-b12-test.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Fasting Blood Sugar (FBS)',
    description: 'Basic diabetes screening test to check blood glucose levels',
    price: 149,
    originalPrice: 249,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: true,
    tags: ['diabetes', 'blood sugar', 'screening'],
    specifications: {
      includes: 'Fasting glucose level',
      preparation: 'Fast for 8-10 hours. Only water allowed',
      reportTime: '6-12 Hours'
    },
    images: ['blood-sugar-test.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Iron Studies Complete',
    description: 'Complete iron profile to detect anemia, iron deficiency, or iron overload',
    price: 799,
    originalPrice: 1299,
    category: 'other', // Using 'other' since diagnostic categories aren't in enum
    brand: 'HealthCare Labs',
    stock: 100,
    featured: false,
    tags: ['iron', 'anemia', 'blood'],
    specifications: {
      includes: 'Serum Iron, TIBC, Ferritin, Transferrin Saturation',
      preparation: 'Fasting 8-12 hours required. Avoid iron supplements for 24 hours',
      reportTime: '24 Hours'
    },
    images: ['iron-studies.jpg'],
    active: true,
    isActive: true
  },

  // Health Packages
  {
    name: 'Basic Health Checkup',
    description: 'Essential health screening package for overall wellness assessment',
    price: 899,
    originalPrice: 1499,
    category: 'other', // Using 'other' since package categories aren't in enum
    brand: 'HealthCare Packages',
    stock: 50,
    featured: false,
    tags: ['health checkup', 'basic', 'wellness'],
    specifications: {
      includes: 'CBC, Blood Sugar, Liver Function, Kidney Function, Lipid Profile',
      preparation: 'Fasting required for some tests',
      reportTime: '24-48 Hours'
    },
    images: ['basic-health-package.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Comprehensive Wellness Package',
    description: 'Complete health assessment with advanced diagnostic tests for thorough evaluation',
    price: 2499,
    originalPrice: 3999,
    category: 'other', // Using 'other' since package categories aren't in enum
    brand: 'HealthCare Packages',
    stock: 50,
    featured: true,
    tags: ['comprehensive', 'complete health', 'advanced'],
    specifications: {
      includes: 'CBC, Blood Sugar, LFT, KFT, Lipid Profile, Thyroid Profile, Vitamin D, Vitamin B12',
      preparation: 'Fasting required for some tests',
      reportTime: '48-72 Hours'
    },
    images: ['comprehensive-wellness.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Senior Citizen Package',
    description: 'Specialized health package designed for elderly patients with age-appropriate tests',
    price: 1799,
    originalPrice: 2999,
    category: 'other', // Using 'other' since package categories aren't in enum
    brand: 'HealthCare Packages',
    stock: 50,
    featured: false,
    tags: ['senior', 'elderly', 'age 60+'],
    specifications: {
      includes: 'CBC, Blood Sugar, LFT, KFT, Lipid Profile, Thyroid, Vitamin D, PSA (for men)',
      preparation: 'Fasting required for some tests',
      reportTime: '48-72 Hours'
    },
    images: ['senior-citizen-package.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Women Care Package',
    description: 'Comprehensive health screening package specifically designed for women\'s health needs',
    price: 1599,
    originalPrice: 2599,
    category: 'other', // Using 'other' since package categories aren't in enum
    brand: 'HealthCare Packages',
    stock: 50,
    featured: false,
    tags: ['women', 'female', 'womens health'],
    specifications: {
      includes: 'CBC, Blood Sugar, LFT, KFT, Lipid Profile, Thyroid, Vitamin D, Vitamin B12, Iron Studies',
      preparation: 'Fasting required for some tests',
      reportTime: '48-72 Hours'
    },
    images: ['women-care-package.jpg'],
    active: true,
    isActive: true
  },

  // Special Offers
  {
    name: 'Full Body Checkup',
    description: 'Complete diagnostic evaluation including all major organ functions and vital health parameters',
    price: 1299,
    originalPrice: 2499,
    category: 'other', // Using 'other' since offer categories aren't in enum
    brand: 'HealthCare Offers',
    stock: 30,
    featured: true,
    tags: ['full body', 'complete', 'special offer'],
    specifications: {
      includes: '72 comprehensive tests covering all major health parameters',
      preparation: 'Fasting required for some tests',
      reportTime: '48-72 Hours'
    },
    images: ['full-body-checkup.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Diabetes Care Package',
    description: 'Specialized package for diabetes monitoring and management with essential tests',
    price: 599,
    originalPrice: 1200,
    category: 'other', // Using 'other' since offer categories aren't in enum
    brand: 'HealthCare Offers',
    stock: 30,
    featured: true,
    tags: ['diabetes', 'blood sugar', 'diabetic care'],
    specifications: {
      includes: '12 tests for comprehensive diabetes management',
      preparation: 'Fasting required for some tests',
      reportTime: '24-48 Hours'
    },
    images: ['diabetes-care-package.jpg'],
    active: true,
    isActive: true
  },
  {
    name: 'Heart Health Package',
    description: 'Cardiovascular health assessment with tests specifically for heart disease risk evaluation',
    price: 1899,
    originalPrice: 3500,
    category: 'other', // Using 'other' since offer categories aren't in enum
    brand: 'HealthCare Offers',
    stock: 30,
    featured: true,
    tags: ['heart', 'cardiac', 'cardiovascular'],
    specifications: {
      includes: '35 tests focused on heart health and risk assessment',
      preparation: 'Fasting required for some tests',
      reportTime: '48-72 Hours'
    },
    images: ['heart-health-package.jpg'],
    active: true,
    isActive: true
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/diagnostic-center', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('🔗 Connected to MongoDB');

    // Find or create admin user for createdBy field
    let adminUser = await User.findOne({ email: 'admin@example.com' });
    
    if (!adminUser) {
      console.log('👤 Creating admin user...');
      adminUser = new User({
        name: 'System Admin',
        email: 'admin@example.com',
        password: 'admin123', // This will be hashed by the User model pre-save hook
        role: 'admin',
        mobileNumber: '9876543210' // Valid 10-digit mobile number
      });
      await adminUser.save();
      console.log('✅ Admin user created successfully');
    } else {
      console.log('👤 Using existing admin user');
    }

    // Clear existing products (optional - comment out if you want to keep existing data)
    console.log('🗑️  Clearing existing products...');
    await Product.deleteMany({});
    
    // Add createdBy to all products
    const productsWithCreator = dummyProducts.map(product => ({
      ...product,
      createdBy: adminUser._id
    }));
    
    // Insert dummy products
    console.log('📦 Inserting dummy products...');
    const insertedProducts = await Product.insertMany(productsWithCreator);
    
    console.log(`✅ Successfully inserted ${insertedProducts.length} products!`);
    console.log('\n📊 Inserted Products Summary:');
    
    // Summary by tags (since we're using 'other' for all categories)
    const diagnosticTests = insertedProducts.filter(p => p.tags.includes('blood test') || p.tags.includes('cholesterol') || p.tags.includes('thyroid') || p.tags.includes('diabetes') || p.tags.includes('liver') || p.tags.includes('kidney') || p.tags.includes('vitamin') || p.tags.includes('iron')).length;
    const packages = insertedProducts.filter(p => p.tags.includes('health checkup') || p.tags.includes('comprehensive') || p.tags.includes('senior') || p.tags.includes('women')).length;
    const offers = insertedProducts.filter(p => p.tags.includes('full body') || p.tags.includes('diabetes care') || p.tags.includes('heart')).length;
    
    console.log(`   🧪 Diagnostic Tests: ${diagnosticTests}`);
    console.log(`   📦 Health Packages: ${packages}`);
    console.log(`   🎯 Special Offers: ${offers}`);
    console.log(`   📄 Total: ${insertedProducts.length}`);
    
    console.log('\n🎉 Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the seeding function
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, dummyProducts };
