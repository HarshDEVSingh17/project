const mongoose = require('mongoose');
const User = require('./models/user');

async function createAdminUser() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/booking-app';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
    
    // Check all users
    const users = await User.find({});
    console.log('All users in database:');
    users.forEach(user => {
      console.log(`ID: ${user._id}, Email: ${user.email}, Role: ${user.role}`);
    });
    
    // Create admin user if not exists
    const adminEmail = 'admin@example.com';
    let adminUser = await User.findOne({ email: adminEmail });
    
    if (!adminUser) {
      console.log('\nCreating admin user...');
      adminUser = new User({
        name: 'Admin User',
        email: adminEmail,
        password: 'admin123',
        mobileNumber: '9876543210',
        role: 'admin'
      });
      await adminUser.save();
      console.log('Admin user created successfully');
    } else {
      console.log('\nAdmin user already exists');
      if (adminUser.role !== 'admin') {
        adminUser.role = 'admin';
        await adminUser.save();
        console.log('Updated user role to admin');
      }
    }
    
    console.log('\nAdmin user details:');
    console.log('ID:', adminUser._id);
    console.log('Email:', adminUser.email);
    console.log('Role:', adminUser.role);
    
    // Test login
    console.log('\nTesting admin login...');
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: adminEmail,
        password: 'admin123'
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('Admin login successful!');
      console.log('Token:', data.data.token.substring(0, 50) + '...');
    } else {
      console.log('Admin login failed');
    }
    
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    await mongoose.connection.close();
  }
}

createAdminUser();
