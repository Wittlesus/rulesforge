/**
 * Pattern matching utilities for code convention detection
 */

/**
 * Check if a string is camelCase
 * @param {string} str
 * @returns {boolean}
 */
function isCamelCase(str) {
  if (!str || str.length === 0) return false;
  // camelCase: starts with lowercase, has at least one uppercase
  return /^[a-z][a-zA-Z0-9]*$/.test(str) && /[A-Z]/.test(str);
}

/**
 * Check if a string is snake_case
 * @param {string} str
 * @returns {boolean}
 */
function isSnakeCase(str) {
  if (!str || str.length === 0) return false;
  // snake_case: all lowercase with underscores
  return /^[a-z][a-z0-9_]*$/.test(str) && str.includes('_');
}

/**
 * Check if a string is kebab-case
 * @param {string} str
 * @returns {boolean}
 */
function isKebabCase(str) {
  if (!str || str.length === 0) return false;
  // kebab-case: all lowercase with hyphens
  return /^[a-z][a-z0-9-]*$/.test(str) && str.includes('-');
}

/**
 * Check if a string is PascalCase
 * @param {string} str
 * @returns {boolean}
 */
function isPascalCase(str) {
  if (!str || str.length === 0) return false;
  // PascalCase: starts with uppercase
  return /^[A-Z][a-zA-Z0-9]*$/.test(str) && str.length > 1;
}

/**
 * Detect quote style in code content
 * @param {string} content - Source code content
 * @returns {'single' | 'double' | 'mixed'}
 */
function detectQuoteStyle(content) {
  // Match string literals (simple approach)
  const singleQuotes = (content.match(/'[^']*'/g) || []).length;
  const doubleQuotes = (content.match(/"[^"]*"/g) || []).length;

  if (singleQuotes === 0 && doubleQuotes === 0) return 'single'; // default
  if (singleQuotes === 0) return 'double';
  if (doubleQuotes === 0) return 'single';

  const ratio = singleQuotes / (singleQuotes + doubleQuotes);
  if (ratio > 0.8) return 'single';
  if (ratio < 0.2) return 'double';
  return 'mixed';
}

/**
 * Detect semicolon style in code content
 * @param {string} content - Source code content
 * @returns {boolean | 'mixed'}
 */
function detectSemicolonStyle(content) {
  const lines = content.split('\n');
  let withSemicolon = 0;
  let withoutSemicolon = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    // Skip empty lines, comments, and lines that are just braces
    if (!trimmed ||
        trimmed.startsWith('//') ||
        trimmed.startsWith('/*') ||
        trimmed.startsWith('*') ||
        /^[{}[\]()]+$/.test(trimmed)) {
      continue;
    }

    // Check if line ends with semicolon (excluding lines that end with { } or :)
    if (trimmed.endsWith(';')) {
      withSemicolon++;
    } else if (!trimmed.endsWith('{') &&
               !trimmed.endsWith('}') &&
               !trimmed.endsWith(',') &&
               !trimmed.endsWith(':') &&
               !trimmed.startsWith('import ') &&
               !trimmed.startsWith('export ')) {
      withoutSemicolon++;
    }
  }

  const total = withSemicolon + withoutSemicolon;
  if (total === 0) return true; // default

  const ratio = withSemicolon / total;
  if (ratio > 0.8) return true;
  if (ratio < 0.2) return false;
  return 'mixed';
}

/**
 * Detect the most common pattern from an array of values
 * @param {string[]} values - Array of values to analyze
 * @param {Function[]} checks - Array of check functions (isCamelCase, isSnakeCase, etc.)
 * @param {string[]} labels - Corresponding labels for each check
 * @returns {string} The most common pattern or 'mixed'
 */
function detectCommonPattern(values, checks, labels) {
  const counts = {};
  labels.forEach(label => counts[label] = 0);

  for (const value of values) {
    for (let i = 0; i < checks.length; i++) {
      if (checks[i](value)) {
        counts[labels[i]]++;
        break; // Only count the first match
      }
    }
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return 'mixed';

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const topCount = sorted[0][1];

  // If the top pattern is less than 60% of total, call it mixed
  if (topCount / total < 0.6) return 'mixed';

  return sorted[0][0];
}

/**
 * Extract identifiers (variable/function names) from JavaScript/TypeScript code
 * Simple approach: match common declaration patterns
 * @param {string} content - Source code content
 * @returns {string[]} Array of identifier names
 */
function extractIdentifiers(content) {
  const identifiers = [];

  // Match: const/let/var name =
  const varDecls = content.matchAll(/(?:const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g);
  for (const match of varDecls) {
    identifiers.push(match[1]);
  }

  // Match: function name(
  const funcDecls = content.matchAll(/function\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g);
  for (const match of funcDecls) {
    identifiers.push(match[1]);
  }

  // Match: name = function( or name: function(
  const funcAssigns = content.matchAll(/([a-zA-Z_][a-zA-Z0-9_]*)\s*[:=]\s*function\s*\(/g);
  for (const match of funcAssigns) {
    identifiers.push(match[1]);
  }

  // Match: async function name(
  const asyncFuncs = content.matchAll(/async\s+function\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g);
  for (const match of asyncFuncs) {
    identifiers.push(match[1]);
  }

  // Match: class Name
  const classes = content.matchAll(/class\s+([a-zA-Z_][a-zA-Z0-9_]*)/g);
  for (const match of classes) {
    identifiers.push(match[1]);
  }

  return identifiers;
}

module.exports = {
  isCamelCase,
  isSnakeCase,
  isKebabCase,
  isPascalCase,
  detectQuoteStyle,
  detectSemicolonStyle,
  detectCommonPattern,
  extractIdentifiers,
};
