# 🧪 Lab Platform API - Automated Test Suite

Complete automated testing framework for the Lab Platform API with comprehensive test coverage for all scenarios.

## 📋 Test Coverage

### 🔐 Authentication Tests (`auth.test.js`)
- ✅ User Registration
- ✅ User Login
- ✅ Profile Management
- ✅ Password Change
- ✅ Logout
- ✅ Error Handling (invalid credentials, missing fields, etc.)
- ✅ Security Tests (unauthorized access, invalid tokens)

### 🧪 Tests Management (`tests.test.js`)
- ✅ Get All Tests (with filtering, pagination, search)
- ✅ Get Test by ID
- ✅ Create Test (Admin only)
- ✅ Update Test (Admin only)
- ✅ Delete Test (Admin only)
- ✅ Test Categories
- ✅ Input Validation
- ✅ Authorization Tests

### 📅 Bookings Management (`bookings.test.js`)
- ✅ Create Individual Test Booking
- ✅ Create Package Booking
- ✅ Get User Bookings
- ✅ Get Booking by ID
- ✅ Update Booking
- ✅ Cancel Booking
- ✅ Get Available Tests/Packages
- ✅ Booking Statistics
- ✅ Error Handling & Validation

### 🔄 Integration Tests (`integration.test.js`)
- ✅ Complete User Journey Flow
- ✅ Admin Management Flow
- ✅ Security & Authorization Tests
- ✅ Performance Tests
- ✅ Data Validation Tests
- ✅ Concurrent Request Handling

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd tests
npm install
```

### 2. Environment Setup
Create a `.env` file in the main project directory:
```env
MONGO_TEST_URI=mongodb://localhost:27017/lab-platform-test
NODE_ENV=test
```

### 3. Run Tests

#### Run All Tests
```bash
npm test
```

#### Run Specific Test Files
```bash
# Authentication tests only
npm run test:auth

# Tests management only
npm run test:tests

# Bookings only
npm run test:bookings

# Integration tests only
npm run test:integration
```

#### Watch Mode (for development)
```bash
npm run test:watch
```

#### Generate Coverage Report
```bash
npm run test:coverage
```

## 📊 Test Reports

### Coverage Report
After running tests with coverage:
```bash
npm run test:coverage
```
Coverage reports will be generated in:
- `../coverage/lcov-report/index.html` (HTML report)
- `../coverage/lcov.info` (LCOV format)
- Console output summary

### Test Results
- ✅ **Passing tests** show with green checkmarks
- ❌ **Failing tests** show with red X marks
- 📊 **Coverage percentage** displayed in console
- ⏱️ **Test execution time** shown for each test

## 🔧 Test Configuration

### Test Database
- Uses separate test database: `lab-platform-test`
- Automatically cleaned before/after each test run
- Isolated from development/production data

### Test Users
- **Test User**: `testuser@example.com` / `testpassword123`
- **Test Admin**: `testadmin@example.com` / `adminpassword123`
- Auto-created for each test run

### Test Data
- Sample tests, packages, labs created automatically
- Realistic test data for comprehensive scenarios
- Proper relationships between entities

## 🎯 Test Scenarios

### Positive Test Cases
- ✅ All successful API operations
- ✅ Proper data flow between endpoints
- ✅ Authentication & authorization
- ✅ Data validation and sanitization

### Negative Test Cases
- ❌ Invalid credentials
- ❌ Missing required fields
- ❌ Unauthorized access attempts
- ❌ Invalid data formats
- ❌ Resource not found errors

### Edge Cases
- 🔍 Empty result sets
- 🔍 Maximum data limits
- 🔍 Special characters in data
- 🔍 Concurrent operations
- 🔍 Performance under load

## 🔍 Debugging

### Failed Tests
When tests fail, check:
1. **Console output** for detailed error messages
2. **Response bodies** for API error details
3. **Database state** for data issues
4. **Network connectivity** for connection problems

### Common Issues
```bash
# MongoDB connection issues
mongod --dbpath /path/to/your/db

# Port conflicts
lsof -i :5000

# Clean test database
mongo lab-platform-test --eval "db.dropDatabase()"
```

### Debug Mode
Add `console.log` statements in tests:
```javascript
console.log('Response:', response.body);
console.log('Status:', response.status);
```

## 📈 Performance Testing

### Load Testing
```bash
# Install artillery for load testing
npm install -g artillery

# Run load test
artillery run load-test-config.yml
```

### Response Time Monitoring
Tests automatically check:
- Response times < 2 seconds
- Concurrent request handling
- Memory usage patterns

## 🔒 Security Testing

### Authentication Tests
- JWT token validation
- Session management
- Password security
- Role-based access

### Authorization Tests
- Admin-only endpoints protection
- User data isolation
- Cross-user access prevention
- API rate limiting

## 📝 Adding New Tests

### Test Structure
```javascript
describe('📝 New Feature Tests', () => {
  let testUser, userToken;

  beforeAll(async () => {
    testUser = await createTestUser();
    userToken = await getAuthToken(testUser);
  });

  it('✅ should perform expected action', async () => {
    const response = await request(app)
      .post('/api/new-endpoint')
      .set('Authorization', `Bearer ${userToken}`)
      .send(testData)
      .expect(200);

    expect(response.body.success).toBe(true);
    // Add more assertions
  });
});
```

### Best Practices
1. **Descriptive test names** with emojis
2. **Arrange-Act-Assert** pattern
3. **Proper cleanup** in afterAll
4. **Error scenarios** testing
5. **Edge cases** coverage

## 🚨 CI/CD Integration

### GitHub Actions
```yaml
name: API Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd tests && npm install
      - run: cd tests && npm test
```

### Docker Testing
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN cd tests && npm install && npm test
```

## 📊 Test Metrics

### Coverage Targets
- **Statements**: >90%
- **Branches**: >85%
- **Functions**: >90%
- **Lines**: >90%

### Performance Benchmarks
- **API Response**: <2s
- **Database Queries**: <500ms
- **Concurrent Users**: 100+
- **Memory Usage**: <512MB

## 🐛 Troubleshooting

### Common Test Failures
1. **Database Connection**: Check MongoDB is running
2. **Port Conflicts**: Ensure port 5000 is free
3. **Timeout Issues**: Increase test timeout if needed
4. **Memory Leaks**: Check for unclosed connections

### Test Environment
```bash
# Reset test environment
cd tests
npm run clean

# Rebuild test data
npm run setup

# Run specific failing test
npm test -- --testNamePattern="specific test name"
```

## 📞 Support

For test-related issues:
1. Check console output for error details
2. Verify MongoDB connection
3. Ensure proper test data setup
4. Review test configuration

---

**🎯 Happy Testing!** This comprehensive test suite ensures your Lab Platform API is robust, secure, and performant.
