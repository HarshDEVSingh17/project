const testDataMapper = {
  // Map JSON field names to schema field names
  fieldMappings: {
    "Test Code": "testCode",
    "Test Name": "testName", 
    "Test Type": "testType",
    "Method": "method",
    "Sample Quantity": "sampleQuantity",
    "Fasting Req?": "fastingRequired",
    "NABL": "NABL",
    "Test Schedule Days": "testScheduleDays",
    "Reported On": "reportedOn",
    "Price": "price",
    "Sample Guideline": "sampleGuideline"
  },

  // Transform single test record
  transformTestRecord(rawData) {
    const transformed = {};
    
    // Map fields using the field mappings
    Object.entries(this.fieldMappings).forEach(([jsonField, schemaField]) => {
      if (rawData[jsonField] !== undefined) {
        transformed[schemaField] = this.transformFieldValue(schemaField, rawData[jsonField]);
      }
    });
    
    return transformed;
  },

  // Transform individual field values based on schema requirements
  transformFieldValue(fieldName, value) {
    switch (fieldName) {
      case 'testCode':
        // Remove # prefix if present
        return value.replace(/^#/, '');
      
      case 'fastingRequired':
        // Convert "YES"/"NO" to boolean
        return value.toUpperCase() === 'YES';
      
      case 'NABL':
        // Convert "Y"/"N" to boolean
        return value.toUpperCase() === 'Y';
      
      case 'testScheduleDays':
        // Convert comma-separated string to array
        if (typeof value === 'string') {
          return value.split(',').map(day => day.trim()).filter(day => day);
        }
        return value;
      
      case 'price':
        // Ensure price is a number
        return Number(value);
      
      default:
        // Return as-is for other fields
        return value;
    }
  },

  // Transform array of test records
  transformTestData(rawTestData) {
    return rawTestData.map(record => this.transformTestRecord(record));
  }
};

module.exports = testDataMapper;
