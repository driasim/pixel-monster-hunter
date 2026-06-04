#!/usr/bin/env node
/**
 * Pixel Monster Hunter - Build Prep Script
 *
 * Checks the environment and prepares for a build. Validates that all
 * required game assets, config files, and dependencies are in place.
 *
 * Usage: node scripts/build-prep.js [options]
 *
 * Options:
 *   --timeout, -t MS  Timeout per check in milliseconds (default: 5000)
 *   --verbose, -v     Show detailed output
 *   --json            Output results as JSON
 *   --no-color        Disable ANSI color output
 *   --help, -h        Show this help message
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Parse CLI arguments
const args = process.argv.slice(2);
const flags = {};
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--timeout' || args[i] === '-t') {
    flags.timeout = parseInt(args[++i], 10);
  } else if (args[i] === '--verbose' || args[i] === '-v') {
    flags.verbose = true;
  } else if (args[i] === '--json') {
    flags.json = true;
  } else if (args[i] === '--no-color') {
    flags.nocolor = true;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`Pixel Monster Hunter - Build Prep Script

Usage: node scripts/build-prep.js [options]

Options:
  --timeout, -t MS  Timeout per check in milliseconds (default: 5000)
  --verbose, -v     Show detailed output
  --json            Output results as JSON
  --no-color        Disable ANSI color output
  --help, -h        Show this help message
`);
    process.exit(0);
  }
}

const TIMEOUT = flags.timeout || 5000;
const VERBOSE = flags.verbose;
const JSON_OUTPUT = flags.json;
const NO_COLOR = flags.nocolor;
const ROOT = path.resolve(__dirname, '..');

const ENABLE_COLOR = !NO_COLOR;
const RED = ENABLE_COLOR ? '\x1b[31m' : '';
const GREEN = ENABLE_COLOR ? '\x1b[32m' : '';
const YELLOW = ENABLE_COLOR ? '\x1b[33m' : '';
const RESET = ENABLE_COLOR ? '\x1b[0m' : '';

const results = [];
let allPassed = true;

function check(label, fn) {
  let passed = false;
  let error = null;
  try {
    passed = fn();
  } catch (err) {
    error = err.message;
  }
  const status = passed ? 'pass' : (error ? 'error' : 'fail');
  results.push({ label, status, error });
  if (VERBOSE || !passed) {
    const color = passed ? GREEN : RED;
    console.log(`${color}[${status.toUpperCase()}]${RESET} ${label}${error ? ': ' + error : ''}`);
  }
  if (!passed) allPassed = false;
}

console.log(`${YELLOW}🎮 Pixel Monster Hunter - Build Prep${RESET}\n`);

// Asset checks
check('package.json exists', () => fs.existsSync(path.join(ROOT, 'package.json')));
check('vite.config.ts exists', () => fs.existsSync(path.join(ROOT, 'vite.config.ts')));
check('index.html exists', () => fs.existsSync(path.join(ROOT, 'index.html')));
check('tsconfig.json exists', () => fs.existsSync(path.join(ROOT, 'tsconfig.json')));
check('src directory exists', () => fs.existsSync(path.join(ROOT, 'src')));
check('src/main.ts exists', () => fs.existsSync(path.join(ROOT, 'src', 'main.ts')));
check('src/game directory exists', () => fs.existsSync(path.join(ROOT, 'src', 'game')));

// Package.json checks
if (fs.existsSync(path.join(ROOT, 'package.json'))) {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  check('dev script configured', () => pkg.scripts && pkg.scripts.dev);
  check('build script configured', () => pkg.scripts && pkg.scripts.build);
}

// Environment check
check('Node.js >= 18', () => {
  const v = process.versions.node.split('.').map(Number);
  return v[0] >= 18;
});

// Summary
console.log(`\n${allPassed ? `${GREEN}✅ All checks passed${RESET}` : `${RED}❌ Some checks failed${RESET}`}`);

if (JSON_OUTPUT) {
  console.log(JSON.stringify({
    passed: allPassed,
    checks: results,
    summary: { total: results.length, passed: results.filter(r => r.status === 'pass').length, failed: results.filter(r => r.status !== 'pass').length }
  }));
}

process.exit(allPassed ? 0 : 1);
