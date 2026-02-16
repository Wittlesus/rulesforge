/**
 * Tests for the scanner module
 */

const { test } = require('node:test');
const assert = require('node:assert');
const { scan } = require('../src/scanner');
const path = require('path');

test('scanner exports main scan function', () => {
  assert.strictEqual(typeof scan, 'function');
});

test('scan throws error for non-existent path', async () => {
  await assert.rejects(
    async () => {
      await scan('/nonexistent/path/that/does/not/exist');
    },
    /Project path does not exist/
  );
});

test('scan returns correct structure', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  // Check all required fields exist
  assert.ok(result.languages);
  assert.ok(Array.isArray(result.languages));
  assert.ok(result.frameworks);
  assert.ok(Array.isArray(result.frameworks));
  assert.ok(result.conventions);
  assert.ok(result.structure);
  assert.ok(result.dependencies);
  assert.ok(Array.isArray(result.dependencies));
  assert.ok(result.devDependencies);
  assert.ok(Array.isArray(result.devDependencies));
  assert.strictEqual(typeof result.projectRoot, 'string');
});

test('scan detects JavaScript in rulesforge project', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  const jsLang = result.languages.find(l => l.name === 'javascript');
  assert.ok(jsLang, 'Should detect JavaScript');
  assert.ok(jsLang.files > 0, 'Should have JavaScript files');
  assert.ok(jsLang.percentage > 0, 'Should have percentage');
});

test('scan detects package manager', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  assert.strictEqual(result.packageManager, 'npm');
});

test('scan detects test framework', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  assert.strictEqual(result.testFramework, 'node:test');
});

test('scan detects project structure', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  assert.strictEqual(result.structure.hasSrc, true);
  assert.strictEqual(result.structure.hasTests, true);
  assert.ok(result.structure.entryPoints.length > 0);
});

test('scan detects conventions', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  const validNamingConventions = ['camelCase', 'snake_case', 'PascalCase', 'mixed'];
  assert.ok(validNamingConventions.includes(result.conventions.naming));

  const validFileNaming = ['kebab-case', 'camelCase', 'PascalCase', 'snake_case', 'mixed'];
  assert.ok(validFileNaming.includes(result.conventions.fileNaming));

  const validImports = ['relative', 'absolute', 'aliases', 'mixed'];
  assert.ok(validImports.includes(result.conventions.imports));

  const validQuotes = ['single', 'double', 'mixed'];
  assert.ok(validQuotes.includes(result.conventions.quotes));
});

test('language detection returns valid percentages', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  if (result.languages.length > 0) {
    const totalPercentage = result.languages.reduce((sum, lang) => sum + lang.percentage, 0);
    // Allow for rounding errors
    assert.ok(totalPercentage >= 99 && totalPercentage <= 101);
  }
});

test('dependencies have name and version', async () => {
  const projectPath = path.resolve(__dirname, '..');
  const result = await scan(projectPath);

  result.dependencies.forEach(dep => {
    assert.ok(dep.name);
    assert.ok(dep.version);
    assert.strictEqual(typeof dep.name, 'string');
    assert.strictEqual(typeof dep.version, 'string');
  });
});
