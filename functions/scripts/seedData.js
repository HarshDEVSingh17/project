const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const Test = require('../models/Test');
const User = require('../models/User');
require('dotenv').config({path: path.resolve(__dirname, '..', '.env')});
require('dotenv').config();

// Load raw lab JSON
const rawDataPath = path.join(__dirname, '..', 'yash-product.json');
const rawTests = JSON.parse(fs.readFileSync(rawDataPath, 'utf-8'));
const CATEGORY_MAP = {
  GRP: 'other',
  INV: 'other',
  PKG: 'other'
};

function truncate(text, max = 100) {
  if (!text) return '';
  return text.length > max ? text.slice(0, max - 3) + '...' : text;
}

function transformTestToProduct(test, adminId) {
  // ✅ DEFINE fullName FIRST
  const fullName = test["Test Name"] || "Unnamed Test";
  return {
    name: truncate(fullName, 100),   // short UI-safe name
    fullName: truncate(fullName, 100),              // full medical name (trimmed to model limit)

    sku: test["Test Code"],
    price: Number(test["Price"]) || 0,
    originalPrice: Number(test["Price"]) || 0,
    category: CATEGORY_MAP[test["Test Type"]] || 'other',

    brand: "Yash Pathology",
    stock: 999,
    featured: false,

    tags: [
      test["Method"],
      test["Test Type"],
      test["NABL"] === "Y" ? "NABL Certified" : "Non-NABL"
    ].filter(Boolean),

    description: truncate(test["Sample Guideline"], 1000) || "",

    specifications: {
      method: test["Method"],
      sampleQuantity: test["Sample Quantity"],
      fastingRequired: test["Fasting Req?"],
      reportTime: test["Reported On"],
      nabl: test["NABL"] === "Y"
    },

    images: [],
    isActive: true,
    createdBy: adminId
  };
}

function transformTestToTestModel(test, index) {
  // Generate unique testCode if missing or empty
  let testCode = test["Test Code"];
  if (!testCode || testCode.trim() === '') {
    testCode = `TEST-${index}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  // Clean and trim testCode
  testCode = testCode.trim();
  
  // Map JSON fields to Test model schema
  return {
    testCode: testCode,
    testName: test["Test Name"] || "Unnamed Test",
    testType: test["Test Type"] === "GRP" || test["Test Type"] === "INV" ? test["Test Type"] : "GRP",
    method: test["Method"] || "Not Specified",
    sampleQuantity: test["Sample Quantity"] || "Not Specified",
    fastingRequired: test["Fasting Req?"] === "Yes" || test["Fasting Req?"] === true || false,
    NABL: test["NABL"] === "Y" || test["NABL"] === true || false,
    reportedOn: test["Reported On"] || "24 Hours",
    price: Number(test["Price"]) || 0,
    sampleGuideline: test["Sample Guideline"] || ""
  };
}

async function seedDatabase() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/booking-app'; 
    await mongoose.connect(mongoUri);

    console.log('🔗 MongoDB connected');

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) throw new Error('Admin user not found');

    // Seed Products
    await Product.deleteMany({});
    console.log('🗑️ Products cleared');

    const products = rawTests
      .filter(t => t["Test Name"] && t["Price"])
      .map(t => transformTestToProduct(t, admin._id));

    await Product.insertMany(products);
    console.log(`✅ Inserted ${products.length} products`);

    // Seed Tests (for /api/tests endpoint)
    await Test.deleteMany({});
    console.log('🗑️ Tests cleared');
    
    // Drop old problematic indexes if they exist
    try {
      const testCollection = mongoose.connection.collection('tests');
      const indexes = await testCollection.indexes();
      for (const index of indexes) {
        if (index.name === 'name_1' || index.key?.name) {
          await testCollection.dropIndex(index.name);
          console.log(`🗑️ Dropped old index: ${index.name}`);
        }
      }
    } catch (indexErr) {
      // Ignore errors if index doesn't exist
      console.log('ℹ️ No old indexes to drop or error dropping:', indexErr.message);
    }

    // Transform and filter tests (don't require Test Code, we'll generate if missing)
    const tests = rawTests
      .filter(t => t["Test Name"] && t["Price"])
      .map((t, index) => transformTestToTestModel(t, index));

    // Remove duplicates based on testCode, keeping the first occurrence
    const uniqueTests = [];
    const seenCodes = new Set();
    let duplicateCount = 0;
    
    for (const test of tests) {
      if (!seenCodes.has(test.testCode)) {
        seenCodes.add(test.testCode);
        uniqueTests.push(test);
      } else {
        duplicateCount++;
        // Generate a new unique code for duplicates
        test.testCode = `TEST-DUP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        uniqueTests.push(test);
      }
    }

    if (duplicateCount > 0) {
      console.log(`⚠️ Found ${duplicateCount} duplicate test codes, generated unique codes`);
    }

    // Insert tests one by one to handle any remaining duplicates gracefully
    let insertedCount = 0;
    let errorCount = 0;
    
    for (const test of uniqueTests) {
      try {
        await Test.create(test);
        insertedCount++;
      } catch (err) {
        if (err.code === 11000) {
          // Duplicate key error - generate new code and retry
          test.testCode = `TEST-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          try {
            await Test.create(test);
            insertedCount++;
          } catch (retryErr) {
            errorCount++;
            console.error(`Failed to insert test: ${test.testName}`, retryErr.message);
          }
        } else {
          errorCount++;
          console.error(`Failed to insert test: ${test.testName}`, err.message);
        }
      }
    }
    
    console.log(`✅ Inserted ${insertedCount} tests${errorCount > 0 ? ` (${errorCount} errors)` : ''}`);

  } catch (err) {
    console.error('❌ Seeding failed:', err);
    if (err.writeErrors) {
      console.error('Duplicate errors:', err.writeErrors.length);
    }
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedDatabase();
}
