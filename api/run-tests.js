#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'cyan');
  log('='.repeat(60), 'cyan');
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue');
}

// Test suites
const testSuites = [
  {
    name: '🧪 Basic Setup Tests',
    file: 'simple.test.js',
    description: 'Basic test environment validation'
  },
  {
    name: '🏥 Health Check Tests',
    file: 'health.test.js',
    description: 'API health check endpoints'
  },
  {
    name: '🔐 Authentication Tests',
    file: 'auth.test.js',
    description: 'User registration, login, profile management'
  },
  {
    name: '🧪 Tests Management',
    file: 'tests.test.js',
    description: 'Test CRUD operations, categories, search'
  },
  {
    name: '📅 Bookings Management',
    file: 'bookings.test.js',
    description: 'Booking creation, management, statistics'
  },
  {
    name: '🔄 Integration Tests',
    file: 'integration.test.js',
    description: 'End-to-end workflows, security, performance'
  }
];

function logSuite(name, description) {
  log(`\n📋 ${name}`, 'bright');
  log(`   ${description}`, 'blue');
}

// Run specific test suite
function runTestSuite(suite) {
  return new Promise((resolve, reject) => {
    logSuite(suite.name, suite.description);
    
    const jestArgs = [
      suite.file,
      '--detectOpenHandles',
      '--forceExit',
      '--testTimeout=60000'
    ];

    const jestProcess = spawn('npx', ['jest', ...jestArgs], {
      cwd: path.join(__dirname, 'tests'),
      stdio: 'pipe',
      shell: true
    });

    let output = '';
    let errorOutput = '';

    jestProcess.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      
      // Process output line by line
      text.split('\n').forEach(line => {
        if (line.includes('✓') || line.includes('PASS')) {
          log(line.trim(), 'green');
        } else if (line.includes('✗') || line.includes('FAIL')) {
          log(line.trim(), 'red');
        } else if (line.includes('Test Suites:') || line.includes('Tests:')) {
          log(line.trim(), 'blue');
        } else if (line.trim()) {
          log(line.trim());
        }
      });
    });

    jestProcess.stderr.on('data', (data) => {
      const text = data.toString();
      errorOutput += text;
      log(text.trim(), 'red');
    });

    jestProcess.on('close', (code) => {
      if (code === 0) {
        logSuccess(`${suite.name} - PASSED`);
        resolve({ suite: suite.name, status: 'passed', output });
      } else {
        logError(`${suite.name} - FAILED`);
        resolve({ suite: suite.name, status: 'failed', output, error: errorOutput });
      }
    });

    jestProcess.on('error', (error) => {
      logError(`Error running ${suite.name}: ${error.message}`);
      reject(error);
    });
  });
}

// Run all test suites
async function runAllTests() {
  logHeader('🧪 Lab Platform API - Automated Test Suite');
  
  const results = [];
  const startTime = Date.now();

  for (const suite of testSuites) {
    try {
      const result = await runTestSuite(suite);
      results.push(result);
    } catch (error) {
      logError(`Failed to run ${suite.name}: ${error.message}`);
      results.push({ suite: suite.name, status: 'error', error: error.message });
    }
  }

  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  // Generate summary report
  logHeader('📊 Test Results Summary');
  
  const passed = results.filter(r => r.status === 'passed').length;
  const failed = results.filter(r => r.status === 'failed').length;
  const errors = results.filter(r => r.status === 'error').length;

  log(`\n📈 Test Statistics:`, 'bright');
  log(`   Total Suites: ${results.length}`, 'blue');
  log(`   ✅ Passed: ${passed}`, 'green');
  log(`   ❌ Failed: ${failed}`, 'red');
  log(`   🚫 Errors: ${errors}`, 'yellow');
  log(`   ⏱️  Duration: ${duration}s`, 'blue');

  // Detailed results
  log(`\n📋 Detailed Results:`, 'bright');
  results.forEach(result => {
    const status = result.status === 'passed' ? '✅' : '❌';
    const color = result.status === 'passed' ? 'green' : 'red';
    log(`   ${status} ${result.suite}`, color);
  });

  // Exit with appropriate code
  if (failed > 0 || errors > 0) {
    log(`\n❌ Tests completed with failures!`, 'red');
    process.exit(1);
  } else {
    log(`\n🎉 All tests passed successfully!`, 'green');
    process.exit(0);
  }
}

// Command line interface
function parseArgs() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    showHelp();
    process.exit(0);
  }
}

function showHelp() {
  logHeader('🧪 Test Runner - Help');
  
  log('Usage:', 'bright');
  log('  node run-tests.js', 'blue');
  
  log('\nOptions:', 'bright');
  log('  -h, --help         Show this help message', 'blue');
  
  log('\nExamples:', 'bright');
  log('  node run-tests.js                    # Run all tests', 'blue');
}

// Main execution
if (require.main === module) {
  parseArgs();
  runAllTests().catch(error => {
    logError(`Test runner failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = {
  runAllTests,
  runTestSuite,
  testSuites
};
