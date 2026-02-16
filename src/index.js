/**
 * RulesForge — Universal AI Coding Rules Generator
 *
 * Shared interfaces that all modules build against.
 */

// Scanner output shape — this is what scanner/index.js returns
// {
//   languages: [{ name: 'typescript', percentage: 78.5, files: 42 }, ...],
//   frameworks: [{ name: 'nextjs', version: '15.1.0', confidence: 'high' }, ...],
//   packageManager: 'npm' | 'yarn' | 'pnpm' | 'bun',
//   testFramework: 'jest' | 'vitest' | 'mocha' | 'node:test' | null,
//   linter: 'eslint' | 'biome' | null,
//   formatter: 'prettier' | 'biome' | null,
//   conventions: {
//     naming: 'camelCase' | 'snake_case' | 'mixed',
//     imports: 'relative' | 'absolute' | 'aliases' | 'mixed',
//     fileNaming: 'kebab-case' | 'camelCase' | 'PascalCase' | 'mixed',
//     semicolons: true | false | 'mixed',
//     quotes: 'single' | 'double' | 'mixed',
//   },
//   structure: {
//     hasSrc: boolean,
//     hasTests: boolean,
//     hasCI: boolean,
//     hasDocs: boolean,
//     entryPoints: string[],
//   },
//   dependencies: { name: string, version: string }[],
//   devDependencies: { name: string, version: string }[],
//   projectRoot: string,
// }

const { scan } = require('./scanner/index.js');
const { generate } = require('./generators/index.js');

module.exports = { scan, generate };
