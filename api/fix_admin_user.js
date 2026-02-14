const mongoose = require('mongoose');
const User = require('./models/user');

async function fixAdminUser() {
  try {
    await mongoose.connect('mongodb://localhost:27017/diagnostic-center');
    console.log('Connected to MongoDB');
    
    // Find all users with admin@example.com email
    const adminUsers = await User.find({ email: 'admin@example.com' });
    console.log(`Found ${adminUsers.length} users with admin@example.com email:`);
    
    adminUsers.forEach((user, index) => {
      console.log(`\nUser ${index + 1}:`);
      console.log('ID:', user._id);
      console.log('Name:', user.name);
      console.log('Email:', user.email);
      console.log('Role:', user.role);
      console.log('Mobile:', user.mobileNumber);
    });
    
    // Update all users with admin@example.com to have admin role
    console.log('\nUpdating all admin@example.com users to admin role...');
    const updateResult = await User.updateMany(
      { email: 'admin@example.com' },
      { role: 'admin' }
    );
    
    console.log(`Updated ${updateResult.modifiedCount} users to admin role`);
    
    // Delete duplicate users if there are multiple
    if (adminUsers.length > 1) {
      console.log('\nDeleting duplicate admin users (keeping the first one)...');
      const usersToDelete = adminUsers.slice(1);
      
      for (const user of usersToDelete) {
        await User.findByIdAndDelete(user._id);
        console.log(`Deleted user: ${user._id}`);
      }
    }
    
    // Verify the fix
    const finalAdminUser = await User.findOne({ email: 'admin@example.com' });
    console.log('\nFinal admin user:');
    console.log('ID:', finalAdminUser._id);
    console.log('Name:', finalAdminUser.name);
    console.log('Email:', finalAdminUser.email);
    console.log('Role:', finalAdminUser.role);
    
    await mongoose.connection.close();
    console.log('\n✅ Admin user fix completed!');
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.connection.close();
  }
}

fixAdminUser();
