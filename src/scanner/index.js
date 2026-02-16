const fs = require('fs/promises');
const path = require('path');
const { detectLanguages, getAllSourceFiles } = require('./language-detector');
const { detectFrameworks } = require('./framework-detector');
const { analyzeDependencies } = require('./dependency-analyzer');
const { analyzeConventions } = require('./convention-analyzer');
const { fileExists, isDirectory } = require('../utils/file-walker');

/**
 * Main scanner function - analyzes a project directory
 * @param {string} projectPath - Absolute path to project root
 * @returns {Promise<Object>} Structured analysis result
 */
async function scan(projectPath) {
  // Validate project path
  if (!projectPath) {
    throw new Error('Project path is required');
  }

  const absolutePath = path.resolve(projectPath);

  if (!(await fileExists(absolutePath))) {
    throw new Error(`Project path does not exist: ${absolutePath}`);
  }

  if (!(await isDirectory(absolutePath))) {
    throw new Error(`Project path is not a directory: ${absolutePath}`);
  }

  // Initialize result object
  const result = {
    languages: [],
    frameworks: [],
    packageManager: null,
    testFramework: null,
    linter: null,
    formatter: null,
    conventions: {
      naming: 'mixed',
      imports: 'mixed',
      fileNaming: 'mixed',
      semicolons: 'mixed',
      quotes: 'mixed',
    },
    structure: {
      hasSrc: false,
      hasTests: false,
      hasCI: false,
      hasDocs: false,
      entryPoints: [],
    },
    dependencies: [],
    devDependencies: [],
    projectRoot: absolutePath,
  };

  try {
    // Run analyses in parallel where possible
    const [languages, packageJson, sourceFiles, structure] = await Promise.all([
      detectLanguages(absolutePath),
      readPackageJson(absolutePath),
      getAllSourceFiles(absolutePath),
      analyzeProjectStructure(absolutePath),
    ]);

    result.languages = languages;
    result.structure = structure;

    // Detect frameworks (requires package.json)
    result.frameworks = await detectFrameworks(absolutePath, packageJson);

    // Analyze dependencies (includes package manager, test framework, etc.)
    const depAnalysis = await analyzeDependencies(absolutePath);
    result.packageManager = depAnalysis.packageManager;
    result.testFramework = depAnalysis.testFramework;
    result.linter = depAnalysis.linter;
    result.formatter = depAnalysis.formatter;
    result.dependencies = depAnalysis.dependencies;
    result.devDependencies = depAnalysis.devDependencies;

    // Analyze conventions (requires source files)
    if (sourceFiles.length > 0) {
      result.conventions = await analyzeConventions(absolutePath, sourceFiles);
    }
  } catch (error) {
    console.error('Error during project scan:', error.message);
    // Return partial results rather than throwing
  }

  return result;
}

/**
 * Read and parse package.json
 * @param {string} projectPath
 * @returns {Promise<Object|null>}
 */
async function readPackageJson(projectPath) {
  const packageJsonPath = path.join(projectPath, 'package.json');

  if (!(await fileExists(packageJsonPath))) {
    return null;
  }

  try {
    const content = await fs.readFile(packageJsonPath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Error reading package.json:', error.message);
    return null;
  }
}

/**
 * Analyze project structure
 * @param {string} projectPath
 * @returns {Promise<Object>}
 */
async function analyzeProjectStructure(projectPath) {
  const structure = {
    hasSrc: false,
    hasTests: false,
    hasCI: false,
    hasDocs: false,
    entryPoints: [],
  };

  // Check for common directories
  const srcDir = path.join(projectPath, 'src');
  structure.hasSrc = await fileExists(srcDir) && await isDirectory(srcDir);

  // Check for test directories
  const testDirs = ['test', 'tests', '__tests__', 'spec'];
  for (const dir of testDirs) {
    const testPath = path.join(projectPath, dir);
    if (await fileExists(testPath) && await isDirectory(testPath)) {
      structure.hasTests = true;
      break;
    }
  }

  // Check for CI config
  const ciFiles = [
    '.github/workflows',
    '.gitlab-ci.yml',
    '.circleci/config.yml',
    'azure-pipelines.yml',
    '.travis.yml',
    'jenkins',
  ];
  for (const file of ciFiles) {
    if (await fileExists(path.join(projectPath, file))) {
      structure.hasCI = true;
      break;
    }
  }

  // Check for docs
  const docsDirs = ['docs', 'doc', 'documentation'];
  for (const dir of docsDirs) {
    const docsPath = path.join(projectPath, dir);
    if (await fileExists(docsPath) && await isDirectory(docsPath)) {
      structure.hasDocs = true;
      break;
    }
  }

  // Detect entry points
  structure.entryPoints = await detectEntryPoints(projectPath);

  return structure;
}

/**
 * Detect entry point files
 * @param {string} projectPath
 * @returns {Promise<string[]>}
 */
async function detectEntryPoints(projectPath) {
  const entryPoints = [];

  // Check common entry point files
  const commonEntryPoints = [
    'index.js',
    'index.ts',
    'main.js',
    'main.ts',
    'app.js',
    'app.ts',
    'server.js',
    'server.ts',
    'src/index.js',
    'src/index.ts',
    'src/main.js',
    'src/main.ts',
    'src/app.js',
    'src/app.ts',
  ];

  for (const entry of commonEntryPoints) {
    const entryPath = path.join(projectPath, entry);
    if (await fileExists(entryPath)) {
      entryPoints.push(entry);
    }
  }

  // Check package.json main/module/exports fields
  const packageJson = await readPackageJson(projectPath);
  if (packageJson) {
    if (packageJson.main && !entryPoints.includes(packageJson.main)) {
      entryPoints.push(packageJson.main);
    }
    if (packageJson.module && !entryPoints.includes(packageJson.module)) {
      entryPoints.push(packageJson.module);
    }
    if (packageJson.bin) {
      if (typeof packageJson.bin === 'string') {
        entryPoints.push(packageJson.bin);
      } else if (typeof packageJson.bin === 'object') {
        Object.values(packageJson.bin).forEach(binPath => {
          if (!entryPoints.includes(binPath)) {
            entryPoints.push(binPath);
          }
        });
      }
    }
  }

  return entryPoints;
}

module.exports = {
  scan,
  readPackageJson,
  analyzeProjectStructure,
  detectEntryPoints,
};
