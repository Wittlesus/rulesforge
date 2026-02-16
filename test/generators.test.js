const { test } = require('node:test');
const assert = require('node:assert');
const { generate } = require('../src/generators/index.js');

// Mock scan result for testing
const mockScanResult = {
  languages: [
    { name: 'typescript', percentage: 78.5, files: 42 },
    { name: 'javascript', percentage: 21.5, files: 15 },
  ],
  frameworks: [
    { name: 'nextjs', version: '15.1.0', confidence: 'high' },
    { name: 'react', version: '18.2.0', confidence: 'high' },
  ],
  packageManager: 'npm',
  testFramework: 'jest',
  linter: 'eslint',
  formatter: 'prettier',
  conventions: {
    naming: 'camelCase',
    imports: 'aliases',
    fileNaming: 'kebab-case',
    semicolons: true,
    quotes: 'single',
  },
  structure: {
    hasSrc: true,
    hasTests: true,
    hasCI: true,
    hasDocs: true,
    entryPoints: ['app/page.tsx', 'app/layout.tsx'],
  },
  dependencies: [
    { name: 'react', version: '18.2.0' },
    { name: 'next', version: '15.1.0' },
  ],
  devDependencies: [
    { name: 'jest', version: '29.0.0' },
    { name: 'eslint', version: '8.0.0' },
  ],
  projectRoot: '/test/project',
};

test('generate() returns all formats by default', () => {
  const result = generate(mockScanResult);

  assert.ok(result['claude-md'], 'Should generate CLAUDE.md');
  assert.ok(result['cursorrules'], 'Should generate .cursorrules');
  assert.ok(result['agents-md'], 'Should generate AGENTS.md');
  assert.ok(result['copilot'], 'Should generate copilot instructions');
});

test('generate() respects format option', () => {
  const result = generate(mockScanResult, { formats: ['claude-md'] });

  assert.ok(result['claude-md'], 'Should generate CLAUDE.md');
  assert.strictEqual(result['cursorrules'], undefined, 'Should not generate .cursorrules');
  assert.strictEqual(result['agents-md'], undefined, 'Should not generate AGENTS.md');
  assert.strictEqual(result['copilot'], undefined, 'Should not generate copilot');
});

test('CLAUDE.md contains expected sections', () => {
  const result = generate(mockScanResult, { formats: ['claude-md'] });
  const content = result['claude-md'];

  assert.ok(content.includes('# Project Overview'), 'Should have Project Overview section');
  assert.ok(content.includes('## Tech Stack'), 'Should have Tech Stack section');
  assert.ok(content.includes('## Code Conventions'), 'Should have Code Conventions section');
  assert.ok(content.includes('## General Guidelines'), 'Should have General Guidelines section');
  assert.ok(content.includes('## Next.js Guidelines'), 'Should have Next.js Guidelines section');
  assert.ok(content.includes('## TypeScript Guidelines'), 'Should have TypeScript Guidelines section');
  assert.ok(content.includes('## Testing Guidelines'), 'Should have Testing Guidelines section');
  assert.ok(content.includes('## Security Guidelines'), 'Should have Security Guidelines section');
});

test('CLAUDE.md includes tech stack details', () => {
  const result = generate(mockScanResult, { formats: ['claude-md'] });
  const content = result['claude-md'];

  assert.ok(content.includes('TypeScript'), 'Should mention TypeScript');
  assert.ok(content.includes('Next.js'), 'Should mention Next.js');
  assert.ok(content.includes('npm'), 'Should mention npm');
  assert.ok(content.includes('jest'), 'Should mention jest');
  assert.ok(content.includes('eslint'), 'Should mention eslint');
  assert.ok(content.includes('prettier'), 'Should mention prettier');
});

test('CLAUDE.md includes conventions', () => {
  const result = generate(mockScanResult, { formats: ['claude-md'] });
  const content = result['claude-md'];

  assert.ok(content.includes('camelCase'), 'Should mention camelCase convention');
  assert.ok(content.includes('kebab-case'), 'Should mention kebab-case file naming');
  assert.ok(content.includes('single'), 'Should mention single quotes');
});

test('.cursorrules is directive-based', () => {
  const result = generate(mockScanResult, { formats: ['cursorrules'] });
  const content = result['cursorrules'];

  assert.ok(content.includes('Always'), 'Should use directive language');
  assert.ok(content.includes('Never') || content.includes('never'), 'Should have prohibitive directives');
});

test('AGENTS.md includes task patterns', () => {
  const result = generate(mockScanResult, { formats: ['agents-md'] });
  const content = result['agents-md'];

  assert.ok(content.includes('## Common Task Patterns'), 'Should have task patterns section');
  assert.ok(content.includes('## File Ownership'), 'Should have file ownership section');
  assert.ok(content.includes('## Agent Coordination'), 'Should have coordination section');
});

test('Copilot instructions are concise', () => {
  const result = generate(mockScanResult, { formats: ['copilot'] });
  const content = result['copilot'];

  // Copilot format should be shorter than CLAUDE.md
  const claudeMd = generate(mockScanResult, { formats: ['claude-md'] })['claude-md'];
  assert.ok(content.length < claudeMd.length, 'Copilot instructions should be shorter than CLAUDE.md');
  assert.ok(content.includes('GitHub Copilot'), 'Should mention Copilot');
});

test('Generated files include footer', () => {
  const result = generate(mockScanResult);

  assert.ok(result['claude-md'].includes('RulesForge'), 'CLAUDE.md should have RulesForge footer');
  assert.ok(result['cursorrules'].includes('RulesForge'), '.cursorrules should have RulesForge footer');
  assert.ok(result['agents-md'].includes('RulesForge'), 'AGENTS.md should have RulesForge footer');
  assert.ok(result['copilot'].includes('RulesForge'), 'Copilot should have RulesForge footer');
});

test('Rules are specific to detected frameworks', () => {
  const result = generate(mockScanResult, { formats: ['claude-md'] });
  const content = result['claude-md'];

  // Should include Next.js specific rules
  assert.ok(content.includes('Server Component') || content.includes('use client'), 'Should have Next.js-specific rules');

  // Should include React specific rules
  assert.ok(content.includes('hook') || content.includes('useState') || content.includes('key prop'), 'Should have React-specific rules');

  // Should include TypeScript specific rules
  assert.ok(content.includes('any') || content.includes('interface') || content.includes('type'), 'Should have TypeScript-specific rules');
});

test('Security rules are included', () => {
  const result = generate(mockScanResult, { formats: ['claude-md'] });
  const content = result['claude-md'];

  assert.ok(content.includes('secret') || content.includes('environment variable'), 'Should have security rules about secrets');
  assert.ok(content.includes('XSS') || content.includes('sanitize'), 'Should have XSS prevention rules');
});
