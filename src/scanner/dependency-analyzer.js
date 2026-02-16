const fs = require('fs/promises');
const path = require('path');
const { fileExists } = require('../utils/file-walker');

/**
 * Analyze project dependencies and configuration
 * @param {string} projectPath - Absolute path to project root
 * @returns {Promise<Object>} Dependency analysis result
 */
async function analyzeDependencies(projectPath) {
  const result = {
    packageManager: null,
    testFramework: null,
    linter: null,
    formatter: null,
    dependencies: [],
    devDependencies: [],
  };

  // Detect package manager (Node.js)
  result.packageManager = await detectPackageManager(projectPath);

  // Try to read package.json
  const packageJsonPath = path.join(projectPath, 'package.json');
  if (await fileExists(packageJsonPath)) {
    try {
      const content = await fs.readFile(packageJsonPath, 'utf-8');
      const pkg = JSON.parse(content);

      // Extract dependencies
      if (pkg.dependencies) {
        result.dependencies = Object.entries(pkg.dependencies).map(([name, version]) => ({
          name,
          version: version.replace(/^[\^~]/, ''), // Remove ^ and ~ prefixes
        }));
      }

      if (pkg.devDependencies) {
        result.devDependencies = Object.entries(pkg.devDependencies).map(([name, version]) => ({
          name,
          version: version.replace(/^[\^~]/, ''),
        }));
      }

      // Detect test framework
      result.testFramework = detectTestFramework(pkg);

      // Detect linter
      result.linter = detectLinter(pkg);

      // Detect formatter
      result.formatter = detectFormatter(pkg);
    } catch (error) {
      console.error('Error reading package.json:', error.message);
    }
  }

  // TODO: Add support for other languages (Python, Rust, Go, etc.)
  // For now, focus on Node.js ecosystem

  return result;
}

/**
 * Detect package manager used in the project
 * @param {string} projectPath
 * @returns {Promise<string|null>}
 */
async function detectPackageManager(projectPath) {
  // Check for lock files
  if (await fileExists(path.join(projectPath, 'pnpm-lock.yaml'))) {
    return 'pnpm';
  }
  if (await fileExists(path.join(projectPath, 'yarn.lock'))) {
    return 'yarn';
  }
  if (await fileExists(path.join(projectPath, 'bun.lockb'))) {
    return 'bun';
  }
  if (await fileExists(path.join(projectPath, 'package-lock.json'))) {
    return 'npm';
  }

  // Default to npm if package.json exists
  if (await fileExists(path.join(projectPath, 'package.json'))) {
    return 'npm';
  }

  return null;
}

/**
 * Detect test framework from package.json
 * @param {Object} pkg - Parsed package.json
 * @returns {string|null}
 */
function detectTestFramework(pkg) {
  const allDeps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  // Check for test frameworks in dependencies
  if (allDeps['vitest']) return 'vitest';
  if (allDeps['jest']) return 'jest';
  if (allDeps['@jest/core']) return 'jest';
  if (allDeps['mocha']) return 'mocha';
  if (allDeps['ava']) return 'ava';
  if (allDeps['tape']) return 'tape';
  if (allDeps['uvu']) return 'uvu';

  // Check for test script using node:test
  if (pkg.scripts) {
    const testScript = pkg.scripts.test || '';
    if (testScript.includes('node --test') || testScript.includes('node:test')) {
      return 'node:test';
    }
    if (testScript.includes('vitest')) return 'vitest';
    if (testScript.includes('jest')) return 'jest';
    if (testScript.includes('mocha')) return 'mocha';
    if (testScript.includes('ava')) return 'ava';
  }

  return null;
}

/**
 * Detect linter from package.json
 * @param {Object} pkg - Parsed package.json
 * @returns {string|null}
 */
function detectLinter(pkg) {
  const allDeps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  // Check for linters in dependencies
  if (allDeps['@biomejs/biome'] || allDeps['biome']) return 'biome';
  if (allDeps['eslint']) return 'eslint';
  if (allDeps['standard']) return 'standard';
  if (allDeps['xo']) return 'xo';

  // Check for config files
  // (Would need fileExists check, but keeping this simple for now)

  return null;
}

/**
 * Detect formatter from package.json
 * @param {Object} pkg - Parsed package.json
 * @returns {string|null}
 */
function detectFormatter(pkg) {
  const allDeps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  // Check for formatters in dependencies
  if (allDeps['@biomejs/biome'] || allDeps['biome']) return 'biome';
  if (allDeps['prettier']) return 'prettier';

  return null;
}

/**
 * Parse Python requirements.txt
 * @param {string} projectPath
 * @returns {Promise<Array<{name: string, version: string}>>}
 */
async function parsePythonRequirements(projectPath) {
  const reqPath = path.join(projectPath, 'requirements.txt');
  if (!(await fileExists(reqPath))) {
    return [];
  }

  try {
    const content = await fs.readFile(reqPath, 'utf-8');
    const lines = content.split('\n');
    const deps = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;

      // Parse lines like "package==1.2.3" or "package>=1.0.0"
      const match = trimmed.match(/^([a-zA-Z0-9_-]+)(?:[=<>]=?)(.+)?$/);
      if (match) {
        deps.push({
          name: match[1],
          version: match[2] || 'latest',
        });
      }
    }

    return deps;
  } catch (error) {
    console.error('Error parsing requirements.txt:', error.message);
    return [];
  }
}

module.exports = {
  analyzeDependencies,
  detectPackageManager,
  detectTestFramework,
  detectLinter,
  detectFormatter,
  parsePythonRequirements,
};
