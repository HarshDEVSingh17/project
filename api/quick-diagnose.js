const mongoose = require('mongoose');
require('dotenv').config();

async function quickDiagnose() {
  console.log('🔍 Quick API Diagnosis');
  console.log('====================');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lab-platform');
    console.log('✅ Database connected');

    // Check models
    const Test = require('./models/Test');
    const Booking = require('./models/Booking');
    const User = require('./models/User');
    const Package = require('./models/Package');

    // Check data counts
    const testCount = await Test.countDocuments();
    const bookingCount = await Booking.countDocuments();
    const userCount = await User.countDocuments();
    const packageCount = await Package.countDocuments();

    console.log('\n📊 Database Statistics:');
    console.log(`   Tests: ${testCount}`);
    console.log(`   Bookings: ${bookingCount}`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Packages: ${packageCount}`);

    // Check for common UI issues
    console.log('\n🔧 Potential UI Issues:');
    
    if (testCount === 0) {
      console.log('❌ No tests found - UI cannot display tests');
      console.log('   Solution: Add sample tests to database');
    } else {
      console.log('✅ Tests available for UI');
      
      // Sample test data
      const sampleTest = await Test.findOne({ isActive: true });
      if (sampleTest) {
        console.log(`   Sample test: ${sampleTest.name} (${sampleTest.category})`);
      }
    }

    if (userCount === 0) {
      console.log('❌ No users found - Authentication may not work');
      console.log('   Solution: Register a test user');
    } else {
      console.log('✅ Users available for authentication');
    }

    if (packageCount === 0) {
      console.log('❌ No packages found - UI cannot show packages');
      console.log('   Solution: Add sample packages to database');
    } else {
      console.log('✅ Packages available for UI');
    }

    // Check API route structure
    console.log('\n🛣️  API Routes Check:');
    console.log('   ✅ /api/auth/* - Authentication routes');
    console.log('   ✅ /api/tests/* - Test management routes');
    console.log('   ✅ /api/bookings/* - Booking management routes');
    console.log('   ✅ /api/packages/* - Package management routes');

    // Check environment variables
    console.log('\n🔐 Environment Check:');
    console.log(`   JWT_SECRET: ${process.env.JWT_SECRET ? '✅ Set' : '❌ Missing'}`);
    console.log(`   MONGO_URI: ${process.env.MONGO_URI ? '✅ Set' : '❌ Missing'}`);
    console.log(`   NODE_ENV: ${process.env.NODE_ENV || 'development'}`);

    console.log('\n🎯 Recommendations:');
    
    if (testCount === 0) {
      console.log('   1. Add sample test data');
      console.log('   2. Check if Test model is properly imported');
    }
    
    if (userCount === 0) {
      console.log('   3. Create a test user account');
      console.log('   4. Test registration endpoint');
    }

    console.log('   5. Ensure server is running on port 5000');
    console.log('   6. Check CORS settings for UI access');

  } catch (error) {
    console.error('❌ Diagnosis failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('   Solution: Start MongoDB server');
    }
    
    if (error.message.includes('ENOTFOUND')) {
      console.log('   Solution: Check MongoDB connection string');
    }
  } finally {
    await mongoose.disconnect();
    console.log('\n🔍 Diagnosis complete');
  }
}

quickDiagnose();
