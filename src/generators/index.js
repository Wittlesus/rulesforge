/**
 * Main generator orchestrator
 * Combines all rule modules and individual generators
 */

const { getBaseRules } = require('../rules/base');
const { getSecurityRules } = require('../rules/security');
const { getTypescriptRules } = require('../rules/typescript');
const { getReactRules } = require('../rules/react');
const { getNextjsRules } = require('../rules/nextjs');
const { getExpressRules } = require('../rules/express');
const { getPythonRules } = require('../rules/python');
const { getTestingRules } = require('../rules/testing');

const { generateClaudeMd } = require('./claude-md');
const { generateCursorrules } = require('./cursorrules');
const { generateAgentsMd } = require('./agents-md');
const { generateCopilot } = require('./copilot');

/**
 * Generate AI coding rules files
 * @param {Object} scanResult - Output from scanner
 * @param {Object} options - Generation options
 * @param {string[]} options.formats - Formats to generate (default: all)
 * @returns {Object} Map of format names to file content
 */
function generate(scanResult, options = {}) {
  const formats = options.formats || ['claude-md', 'cursorrules', 'agents-md', 'copilot'];

  // Collect all applicable rules
  const rules = {
    base: getBaseRules(scanResult),
    security: getSecurityRules(scanResult),
    typescript: getTypescriptRules(scanResult),
    react: getReactRules(scanResult),
    nextjs: getNextjsRules(scanResult),
    express: getExpressRules(scanResult),
    python: getPythonRules(scanResult),
    testing: getTestingRules(scanResult),
  };

  // Filter out empty rule sets
  const activeRules = Object.entries(rules)
    .filter(([_, ruleList]) => ruleList.length > 0)
    .reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {});

  // Generate requested formats
  const output = {};

  if (formats.includes('claude-md')) {
    output['claude-md'] = generateClaudeMd(scanResult, activeRules);
  }

  if (formats.includes('cursorrules')) {
    output['cursorrules'] = generateCursorrules(scanResult, activeRules);
  }

  if (formats.includes('agents-md')) {
    output['agents-md'] = generateAgentsMd(scanResult, activeRules);
  }

  if (formats.includes('copilot')) {
    output['copilot'] = generateCopilot(scanResult, activeRules);
  }

  return output;
}

module.exports = {
  generate,
};
