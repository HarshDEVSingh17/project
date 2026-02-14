#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Test configuration
const testConfig = {
  testDir: path.join(__dirname, 'tests'),
  timeout: 60000, // 60 seconds
  parallel: false,
  coverage: false,
  watch: false,
  verbose: true
};

// Test suites
const testSuites = [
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

// Utility functions
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'cyan');
  log('='.repeat(60), 'cyan');
}

function logSuite(name, description) {
  log(`\n📋 ${name}`, 'bright');
  log(`   ${description}`, 'blue');
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue');
}

// Check if test directory exists
function checkTestEnvironment() {
  if (!fs.existsSync(testConfig.testDir)) {
    logError('Test directory not found!');
    logInfo('Creating test directory...');
    fs.mkdirSync(testConfig.testDir, { recursive: true });
  }

  const packageJsonPath = path.join(testConfig.testDir, 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    logError('Test package.json not found!');
    logInfo('Please run: cd tests && npm install');
    return false;
  }

  return true;
}

// Install test dependencies
function installDependencies() {
  return new Promise((resolve, reject) => {
    logInfo('Installing test dependencies...');
    
    const npmInstall = spawn('npm', ['install'], {
      cwd: testConfig.testDir,
      stdio: 'pipe'
    });

    npmInstall.stdout.on('data', (data) => {
      if (testConfig.verbose) {
        process.stdout.write(data);
      }
    });

    npmInstall.stderr.on('data', (data) => {
      if (testConfig.verbose) {
        process.stderr.write(data);
      }
    });

    npmInstall.on('close', (code) => {
      if (code === 0) {
        logSuccess('Dependencies installed successfully');
        resolve();
      } else {
        logError(`Failed to install dependencies (exit code: ${code})`);
        reject(new Error('Dependency installation failed'));
      }
    });
  });
}

// Run specific test suite
function runTestSuite(suite) {
  return new Promise((resolve, reject) => {
    logSuite(suite.name, suite.description);
    
    const jestArgs = [
      suite.file,
      '--detectOpenHandles',
      '--forceExit',
      '--testTimeout=' + testConfig.timeout
    ];

    if (testConfig.coverage) {
      jestArgs.push('--coverage');
    }

    if (testConfig.verbose) {
      jestArgs.push('--verbose');
    }

    const jestProcess = spawn('npx', ['jest', ...jestArgs], {
      cwd: testConfig.testDir,
      stdio: 'pipe'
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
        } else if (testConfig.verbose && line.trim()) {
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
  
  if (!checkTestEnvironment()) {
    process.exit(1);
  }

  try {
    await installDependencies();
  } catch (error) {
    logError('Failed to install dependencies');
    process.exit(1);
  }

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

  // Coverage report
  if (testConfig.coverage) {
    const coverageDir = path.join(__dirname, 'coverage');
    if (fs.existsSync(coverageDir)) {
      log(`\n📊 Coverage Report:`, 'bright');
      log(`   📄 HTML Report: ${path.join(coverageDir, 'lcov-report', 'index.html')}`, 'blue');
      log(`   📄 LCOV Report: ${path.join(coverageDir, 'lcov.info')}`, 'blue');
    }
  }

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
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--coverage':
      case '-c':
        testConfig.coverage = true;
        break;
      case '--watch':
      case '-w':
        testConfig.watch = true;
        break;
      case '--verbose':
      case '-v':
        testConfig.verbose = true;
        break;
      case '--timeout':
      case '-t':
        testConfig.timeout = parseInt(args[++i]) || 60000;
        break;
      case '--help':
      case '-h':
        showHelp();
        process.exit(0);
        break;
      default:
        if (arg.startsWith('--')) {
          logWarning(`Unknown option: ${arg}`);
        }
    }
  }
}

function showHelp() {
  logHeader('🧪 Test Runner - Help');
  
  log('Usage:', 'bright');
  log('  node test-runner.js [options]', 'blue');
  
  log('\nOptions:', 'bright');
  log('  -c, --coverage     Generate coverage report', 'blue');
  log('  -w, --watch        Watch mode for development', 'blue');
  log('  -v, --verbose      Verbose output', 'blue');
  log('  -t, --timeout <ms> Test timeout in milliseconds', 'blue');
  log('  -h, --help         Show this help message', 'blue');
  
  log('\nExamples:', 'bright');
  log('  node test-runner.js                    # Run all tests', 'blue');
  log('  node test-runner.js --coverage         # Run with coverage', 'blue');
  log('  node test-runner.js --verbose          # Run with verbose output', 'blue');
  log('  node test-runner.js --timeout 120000   # Set timeout to 2 minutes', 'blue');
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
  testConfig,
  testSuites
};
