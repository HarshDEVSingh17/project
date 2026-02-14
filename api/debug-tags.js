const mongoose = require('mongoose');
const Product = require('./models/product');

async function debugTags() {
  try {
    await mongoose.connect('mongodb://localhost:27017/diagnostic-center');
    console.log('Connected to MongoDB');
    
    // Test the exact query the API is making
    const tags = ['full body', 'diabetes care', 'heart'];
    const query = {
      isActive: true,
      featured: true,
      tags: { $in: tags }
    };
    
    console.log('Query:', JSON.stringify(query, null, 2));
    
    const products = await Product.find(query);
    console.log('Found products:', products.length);
    
    if (products.length > 0) {
      products.forEach((p, i) => {
        console.log(`Product ${i+1}: ${p.name}`);
        console.log(`  Tags: ${p.tags}`);
        console.log(`  Featured: ${p.featured}`);
      });
    }
    
    // Let's also check what products have these tags individually
    console.log('\nProducts with "full body" tag:');
    const fullBodyProducts = await Product.find({ tags: 'full body' });
    console.log('Count:', fullBodyProducts.length);
    
    console.log('\nProducts with "diabetes care" tag:');
    const diabetesCareProducts = await Product.find({ tags: 'diabetes care' });
    console.log('Count:', diabetesCareProducts.length);
    
    console.log('\nProducts with "heart" tag:');
    const heartProducts = await Product.find({ tags: 'heart' });
    console.log('Count:', heartProducts.length);
    
    // Check all featured products
    console.log('\nAll featured products:');
    const featuredProducts = await Product.find({ featured: true, isActive: true });
    console.log('Count:', featuredProducts.length);
    featuredProducts.forEach((p, i) => {
      console.log(`  ${i+1}. ${p.name} - Tags: ${p.tags}`);
    });
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

debugTags();
