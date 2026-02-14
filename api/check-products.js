const mongoose = require('mongoose');
const Product = require('./models/product');

async function checkProducts() {
  try {
    await mongoose.connect('mongodb://localhost:27017/diagnostic-center');
    console.log('Connected to MongoDB');
    
    // Check all products
    const allProducts = await Product.find({});
    console.log('Total products in DB:', allProducts.length);
    
    // Check products with isActive field
    const withIsActive = await Product.find({ isActive: { $exists: true } });
    console.log('Products with isActive field:', withIsActive.length);
    
    // Check products with isActive: true
    const activeProducts = await Product.find({ isActive: true });
    console.log('Products with isActive: true:', activeProducts.length);
    
    // Check first product details
    if (allProducts.length > 0) {
      const first = allProducts[0];
      console.log('\nFirst product details:');
      console.log('  Name:', first.name);
      console.log('  isActive:', first.isActive);
      console.log('  active:', first.active);
      console.log('  featured:', first.featured);
      console.log('  Tags:', first.tags);
    }
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

checkProducts();
