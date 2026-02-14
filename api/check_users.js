const mongoose = require('mongoose');
const User = require('./models/user');

async function checkUsers() {
  try {
    await mongoose.connect('mongodb://localhost:27017/diagnostic-center');
    console.log('Connected to MongoDB');
    
    // Find all users
    const users = await User.find({});
    console.log('\nAll users:');
    users.forEach(user => {
      console.log(`ID: ${user._id}, Email: ${user.email}, Role: ${user.role}`);
    });
    
    // Find admin user specifically
    const adminUser = await User.findOne({ email: 'admin@example.com' });
    console.log('\nAdmin user details:');
    if (adminUser) {
      console.log('ID:', adminUser._id);
      console.log('Email:', adminUser.email);
      console.log('Role:', adminUser.role);
      console.log('Name:', adminUser.name);
    } else {
      console.log('Admin user not found!');
    }
    
    // Test login
    console.log('\nTesting login...');
    const testUser = await User.findOne({ email: 'admin@example.com' }).select('+password');
    if (testUser) {
      console.log('Found user for login test:', testUser._id);
      console.log('User role:', testUser.role);
      
      // Test password match
      const isMatch = await testUser.matchPassword('admin123');
      console.log('Password match:', isMatch);
    }
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    await mongoose.connection.close();
  }
}

checkUsers();
