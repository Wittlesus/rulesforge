const path = require('path');
const { fileExists } = require('../utils/file-walker');

/**
 * Framework detection rules
 * Each rule has: name, dependencies to check, config files to check, and import patterns
 */
const FRAMEWORK_RULES = [
  // JavaScript/TypeScript frameworks
  {
    name: 'nextjs',
    dependencies: ['next'],
    configFiles: ['next.config.js', 'next.config.mjs', 'next.config.ts'],
    importPatterns: [/from ['"]next\//],
  },
  {
    name: 'remix',
    dependencies: ['@remix-run/react', '@remix-run/node'],
    configFiles: ['remix.config.js'],
    importPatterns: [/from ['"]@remix-run\//],
  },
  {
    name: 'astro',
    dependencies: ['astro'],
    configFiles: ['astro.config.mjs', 'astro.config.js', 'astro.config.ts'],
    importPatterns: [/from ['"]astro/],
  },
  {
    name: 'nuxt',
    dependencies: ['nuxt'],
    configFiles: ['nuxt.config.js', 'nuxt.config.ts'],
    importPatterns: [/from ['"]nuxt/],
  },
  {
    name: 'sveltekit',
    dependencies: ['@sveltejs/kit'],
    configFiles: ['svelte.config.js'],
    importPatterns: [/from ['"]\$app\//],
  },
  {
    name: 'svelte',
    dependencies: ['svelte'],
    configFiles: ['svelte.config.js'],
    importPatterns: [],
  },
  {
    name: 'vue',
    dependencies: ['vue'],
    configFiles: ['vue.config.js'],
    importPatterns: [/from ['"]vue/],
  },
  {
    name: 'react',
    dependencies: ['react'],
    configFiles: [],
    importPatterns: [/from ['"]react/],
  },
  {
    name: 'express',
    dependencies: ['express'],
    configFiles: [],
    importPatterns: [/from ['"]express['"]/],
  },
  {
    name: 'fastify',
    dependencies: ['fastify'],
    configFiles: [],
    importPatterns: [/from ['"]fastify['"]/],
  },
  {
    name: 'hono',
    dependencies: ['hono'],
    configFiles: [],
    importPatterns: [/from ['"]hono['"]/],
  },
  {
    name: 'nestjs',
    dependencies: ['@nestjs/core'],
    configFiles: ['nest-cli.json'],
    importPatterns: [/from ['"]@nestjs\//],
  },
  {
    name: 'gatsby',
    dependencies: ['gatsby'],
    configFiles: ['gatsby-config.js', 'gatsby-config.ts'],
    importPatterns: [/from ['"]gatsby/],
  },
  {
    name: 'vite',
    dependencies: ['vite'],
    configFiles: ['vite.config.js', 'vite.config.ts'],
    importPatterns: [],
  },

  // Python frameworks
  {
    name: 'django',
    dependencies: ['django'],
    configFiles: ['manage.py', 'settings.py'],
    importPatterns: [/from django/, /import django/],
  },
  {
    name: 'flask',
    dependencies: ['flask'],
    configFiles: [],
    importPatterns: [/from flask/, /import flask/],
  },
  {
    name: 'fastapi',
    dependencies: ['fastapi'],
    configFiles: [],
    importPatterns: [/from fastapi/, /import fastapi/],
  },

  // Ruby frameworks
  {
    name: 'rails',
    dependencies: ['rails'],
    configFiles: ['Gemfile', 'config/application.rb'],
    importPatterns: [],
  },

  // Java frameworks
  {
    name: 'spring-boot',
    dependencies: ['spring-boot'],
    configFiles: ['pom.xml', 'build.gradle'],
    importPatterns: [],
  },
];

/**
 * Detect frameworks used in a project
 * @param {string} projectPath - Absolute path to project root
 * @param {Object} packageJson - Parsed package.json (optional)
 * @returns {Promise<Array<{name: string, version: string, confidence: string}>>}
 */
async function detectFrameworks(projectPath, packageJson = null) {
  const detected = [];

  // Get all dependencies from package.json if provided
  const allDeps = packageJson ? {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  } : {};

  for (const rule of FRAMEWORK_RULES) {
    const result = await detectFramework(projectPath, rule, allDeps);
    if (result) {
      detected.push(result);
    }
  }

  // Sort by confidence (high > medium > low)
  const confidenceOrder = { high: 3, medium: 2, low: 1 };
  detected.sort((a, b) => confidenceOrder[b.confidence] - confidenceOrder[a.confidence]);

  return detected;
}

/**
 * Detect a single framework
 * @param {string} projectPath
 * @param {Object} rule - Framework detection rule
 * @param {Object} allDeps - All dependencies from package.json
 * @returns {Promise<Object|null>}
 */
async function detectFramework(projectPath, rule, allDeps) {
  let foundInDeps = false;
  let version = 'unknown';

  // Check if framework is in dependencies
  for (const dep of rule.dependencies) {
    if (allDeps[dep]) {
      foundInDeps = true;
      version = allDeps[dep].replace(/^[\^~]/, '');
      break;
    }
  }

  // Check if config files exist
  let foundConfigFile = false;
  for (const configFile of rule.configFiles) {
    if (await fileExists(path.join(projectPath, configFile))) {
      foundConfigFile = true;
      break;
    }
  }

  // Determine confidence level
  let confidence = null;
  if (foundInDeps && foundConfigFile) {
    confidence = 'high';
  } else if (foundInDeps) {
    confidence = 'medium';
  } else if (foundConfigFile) {
    confidence = 'low';
  }

  if (confidence) {
    return {
      name: rule.name,
      version,
      confidence,
    };
  }

  // TODO: Check import patterns by scanning source files
  // This would require reading files, which we can add later if needed
  // For now, dependency + config file detection is sufficient

  return null;
}

/**
 * Get version of a specific framework from package.json
 * @param {Object} packageJson - Parsed package.json
 * @param {string} frameworkName - Framework name
 * @returns {string|null}
 */
function getFrameworkVersion(packageJson, frameworkName) {
  if (!packageJson) return null;

  const allDeps = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };

  const rule = FRAMEWORK_RULES.find(r => r.name === frameworkName);
  if (!rule) return null;

  for (const dep of rule.dependencies) {
    if (allDeps[dep]) {
      return allDeps[dep].replace(/^[\^~]/, '');
    }
  }

  return null;
}

module.exports = {
  detectFrameworks,
  detectFramework,
  getFrameworkVersion,
  FRAMEWORK_RULES,
};
