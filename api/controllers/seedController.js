const fs = require('fs');
const path = require('path');
const Product = require('../models/product');
const Test = require('../models/Test');
const User = require('../models/user');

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
  const fullName = test["Test Name"] || "Unnamed Test";
  return {
    name: truncate(fullName, 100),
    fullName: truncate(fullName, 100),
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
  let testCode = test["Test Code"];
  if (!testCode || testCode.trim() === '') {
    testCode = `TEST-${index}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  testCode = testCode.trim();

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

// POST /api/seed/database
exports.seedDatabase = async (req, res) => {
  try {
    // Check if user is admin
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admin users can seed the database'
      });
    }

    // Load raw lab JSON
    const rawDataPath = path.join(__dirname, '..', 'yash-product.json');
    if (!fs.existsSync(rawDataPath)) {
      return res.status(400).json({
        success: false,
        message: 'Data file (yash-product.json) not found'
      });
    }

    const rawTests = JSON.parse(fs.readFileSync(rawDataPath, 'utf-8'));

    // Find admin user
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      return res.status(400).json({
        success: false,
        message: 'Admin user not found in database'
      });
    }

    // Seed Products
    await Product.deleteMany({});
    const products = rawTests
      .filter(t => t["Test Name"] && t["Price"])
      .map(t => transformTestToProduct(t, admin._id));

    await Product.insertMany(products);

    // Seed Tests
    await Test.deleteMany({});

    // Drop old problematic indexes if they exist
    try {
      const testCollection = require('mongoose').connection.collection('tests');
      const indexes = await testCollection.indexes();
      for (const index of indexes) {
        if (index.name === 'name_1' || index.key?.name) {
          await testCollection.dropIndex(index.name);
        }
      }
    } catch (indexErr) {
      // Ignore errors if index doesn't exist
    }

    // Transform and filter tests
    const tests = rawTests
      .filter(t => t["Test Name"] && t["Price"])
      .map((t, index) => transformTestToTestModel(t, index));

    // Remove duplicates based on testCode
    const uniqueTests = [];
    const seenCodes = new Set();
    let duplicateCount = 0;

    for (const test of tests) {
      if (!seenCodes.has(test.testCode)) {
        seenCodes.add(test.testCode);
        uniqueTests.push(test);
      } else {
        duplicateCount++;
        test.testCode = `TEST-DUP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        uniqueTests.push(test);
      }
    }

    // Insert tests one by one
    let insertedCount = 0;
    let errorCount = 0;

    for (const test of uniqueTests) {
      try {
        await Test.create(test);
        insertedCount++;
      } catch (err) {
        if (err.code === 11000) {
          test.testCode = `TEST-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          try {
            await Test.create(test);
            insertedCount++;
          } catch (retryErr) {
            errorCount++;
          }
        } else {
          errorCount++;
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Database seeded successfully',
      data: {
        productsInserted: products.length,
        testsInserted: insertedCount,
        testErrors: errorCount,
        duplicatesHandled: duplicateCount
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error seeding database',
      error: error.message
    });
  }
};
