const fs = require('fs/promises');
const path = require('path');
const {
  isCamelCase,
  isSnakeCase,
  isKebabCase,
  isPascalCase,
  detectQuoteStyle,
  detectSemicolonStyle,
  detectCommonPattern,
  extractIdentifiers,
} = require('../utils/pattern-matcher');

/**
 * Analyze coding conventions in source files
 * @param {string} projectPath - Absolute path to project root
 * @param {string[]} sourceFiles - Array of source file paths
 * @returns {Promise<Object>} Conventions object
 */
async function analyzeConventions(projectPath, sourceFiles) {
  const conventions = {
    naming: 'mixed',
    imports: 'mixed',
    fileNaming: 'mixed',
    semicolons: 'mixed',
    quotes: 'mixed',
  };

  if (!sourceFiles || sourceFiles.length === 0) {
    return conventions;
  }

  // Sample up to 20 files for analysis (to keep it fast)
  const samplesToAnalyze = sourceFiles.slice(0, 20);

  // Collect data from sampled files
  const fileNames = [];
  const identifiers = [];
  const importStatements = [];
  const quoteStyles = [];
  const semicolonStyles = [];

  for (const filePath of samplesToAnalyze) {
    try {
      // Extract file name (without extension)
      const baseName = path.basename(filePath, path.extname(filePath));
      fileNames.push(baseName);

      // Read file content
      const content = await fs.readFile(filePath, 'utf-8');

      // Extract identifiers (variable/function names)
      const fileIdentifiers = extractIdentifiers(content);
      identifiers.push(...fileIdentifiers);

      // Extract import statements
      const imports = extractImportStatements(content);
      importStatements.push(...imports);

      // Detect quote style (for JS/TS files only)
      const ext = path.extname(filePath);
      if (['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'].includes(ext)) {
        quoteStyles.push(detectQuoteStyle(content));
        semicolonStyles.push(detectSemicolonStyle(content));
      }
    } catch (error) {
      // Skip files that can't be read
      continue;
    }
  }

  // Analyze collected data
  conventions.fileNaming = analyzeFileNaming(fileNames);
  conventions.naming = analyzeNamingConvention(identifiers);
  conventions.imports = analyzeImportStyle(importStatements);
  conventions.quotes = analyzeQuoteStyle(quoteStyles);
  conventions.semicolons = analyzeSemicolonStyle(semicolonStyles);

  return conventions;
}

/**
 * Analyze file naming convention
 * @param {string[]} fileNames
 * @returns {string}
 */
function analyzeFileNaming(fileNames) {
  if (fileNames.length === 0) return 'mixed';

  return detectCommonPattern(
    fileNames,
    [isKebabCase, isPascalCase, isCamelCase, isSnakeCase],
    ['kebab-case', 'PascalCase', 'camelCase', 'snake_case']
  );
}

/**
 * Analyze variable/function naming convention
 * @param {string[]} identifiers
 * @returns {string}
 */
function analyzeNamingConvention(identifiers) {
  if (identifiers.length === 0) return 'camelCase'; // default

  // Filter out very short names (less than 3 chars) as they're ambiguous
  const filtered = identifiers.filter(id => id.length >= 3);
  if (filtered.length === 0) return 'camelCase';

  return detectCommonPattern(
    filtered,
    [isCamelCase, isPascalCase, isSnakeCase],
    ['camelCase', 'PascalCase', 'snake_case']
  );
}

/**
 * Extract import statements from code
 * @param {string} content
 * @returns {Array<{type: string, path: string}>}
 */
function extractImportStatements(content) {
  const imports = [];

  // Match ES6 imports: import ... from 'path'
  const es6Imports = content.matchAll(/import\s+.*?from\s+['"]([^'"]+)['"]/g);
  for (const match of es6Imports) {
    imports.push({ type: 'es6', path: match[1] });
  }

  // Match require: require('path')
  const requireImports = content.matchAll(/require\s*\(\s*['"]([^'"]+)['"]\s*\)/g);
  for (const match of requireImports) {
    imports.push({ type: 'require', path: match[1] });
  }

  return imports;
}

/**
 * Analyze import style (relative vs absolute vs aliases)
 * @param {Array<{type: string, path: string}>} importStatements
 * @returns {string}
 */
function analyzeImportStyle(importStatements) {
  if (importStatements.length === 0) return 'mixed';

  let relative = 0;
  let absolute = 0;
  let aliases = 0;

  for (const imp of importStatements) {
    const p = imp.path;

    // Skip node built-ins and npm packages
    if (!p.startsWith('.') && !p.startsWith('/') && !p.startsWith('@/') && !p.startsWith('~')) {
      continue;
    }

    if (p.startsWith('./') || p.startsWith('../')) {
      relative++;
    } else if (p.startsWith('@/') || p.startsWith('~/')) {
      aliases++;
    } else if (p.startsWith('/')) {
      absolute++;
    }
  }

  const total = relative + absolute + aliases;
  if (total === 0) return 'relative'; // default

  // Determine dominant style
  const relativeRatio = relative / total;
  const aliasRatio = aliases / total;
  const absoluteRatio = absolute / total;

  if (relativeRatio > 0.7) return 'relative';
  if (aliasRatio > 0.7) return 'aliases';
  if (absoluteRatio > 0.7) return 'absolute';

  return 'mixed';
}

/**
 * Analyze quote style across files
 * @param {string[]} quoteStyles - Array of quote styles from individual files
 * @returns {string}
 */
function analyzeQuoteStyle(quoteStyles) {
  if (quoteStyles.length === 0) return 'single'; // default

  let single = 0;
  let double = 0;
  let mixed = 0;

  for (const style of quoteStyles) {
    if (style === 'single') single++;
    else if (style === 'double') double++;
    else mixed++;
  }

  const total = quoteStyles.length;
  if (single / total > 0.6) return 'single';
  if (double / total > 0.6) return 'double';
  return 'mixed';
}

/**
 * Analyze semicolon style across files
 * @param {Array<boolean|'mixed'>} semicolonStyles
 * @returns {boolean|'mixed'}
 */
function analyzeSemicolonStyle(semicolonStyles) {
  if (semicolonStyles.length === 0) return true; // default

  let withSemi = 0;
  let withoutSemi = 0;
  let mixed = 0;

  for (const style of semicolonStyles) {
    if (style === true) withSemi++;
    else if (style === false) withoutSemi++;
    else mixed++;
  }

  const total = semicolonStyles.length;
  if (withSemi / total > 0.6) return true;
  if (withoutSemi / total > 0.6) return false;
  return 'mixed';
}

module.exports = {
  analyzeConventions,
  analyzeFileNaming,
  analyzeNamingConvention,
  analyzeImportStyle,
  analyzeQuoteStyle,
  analyzeSemicolonStyle,
  extractImportStatements,
};
