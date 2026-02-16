#!/usr/bin/env node

const { Command } = require('commander');
const fs = require('fs');
const path = require('path');
const colors = require('./utils/colors');
const packageJson = require('../package.json');

// Import scanner and generators
// These will be implemented by other layers
let scan, generate;
let modulesAvailable = true;
try {
  const scannerModule = require('./scanner/index');
  const generatorModule = require('./generators/index');
  scan = scannerModule.scan;
  generate = generatorModule.generate;
} catch (err) {
  // Graceful degradation if modules aren't built yet
  // Still allow --help and --version to work
  modulesAvailable = false;
}

/**
 * Simple spinner using dots
 */
function startSpinner(message) {
  const frames = ['.', '..', '...'];
  let frameIndex = 0;
  process.stdout.write(message);

  const interval = setInterval(() => {
    process.stdout.write(`\r${message}${frames[frameIndex]}`);
    frameIndex = (frameIndex + 1) % frames.length;
  }, 500);

  return () => {
    clearInterval(interval);
    process.stdout.write(`\r${message}${colors.green('✓')}\n`);
  };
}

/**
 * Format scan results summary
 */
function formatScanSummary(scanResult) {
  const parts = [];

  // Languages
  if (scanResult.languages && scanResult.languages.length > 0) {
    const topLang = scanResult.languages[0];
    parts.push(`${colors.bold(topLang.name)} (${topLang.percentage.toFixed(0)}%)`);
  }

  // Frameworks
  if (scanResult.frameworks && scanResult.frameworks.length > 0) {
    scanResult.frameworks.forEach(fw => {
      const version = fw.version ? ` ${fw.version}` : '';
      parts.push(`${colors.bold(fw.name)}${version}`);
    });
  }

  // Package manager
  if (scanResult.packageManager) {
    parts.push(scanResult.packageManager);
  }

  // Test framework
  if (scanResult.testFramework) {
    parts.push(scanResult.testFramework);
  }

  // Linter
  if (scanResult.linter) {
    parts.push(scanResult.linter);
  }

  // Formatter
  if (scanResult.formatter) {
    parts.push(scanResult.formatter);
  }

  console.log(colors.blue('Found: ') + parts.join(', '));

  // Conventions
  if (scanResult.conventions) {
    const conv = scanResult.conventions;
    const convParts = [];

    if (conv.naming && conv.naming !== 'mixed') convParts.push(conv.naming);
    if (conv.quotes && conv.quotes !== 'mixed') convParts.push(`${conv.quotes} quotes`);
    if (conv.semicolons === true) convParts.push('semicolons');
    if (conv.semicolons === false) convParts.push('no semicolons');
    if (conv.imports && conv.imports !== 'mixed') convParts.push(`${conv.imports} imports`);

    if (convParts.length > 0) {
      console.log(colors.blue('Conventions: ') + convParts.join(', '));
    }
  }
}

/**
 * Count total rules in generated content
 */
function countRules(content) {
  // Simple heuristic: count lines that look like rules
  // - Lines starting with ## or ### (headers)
  // - Lines starting with - or * (bullets)
  const lines = content.split('\n');
  return lines.filter(line => {
    const trimmed = line.trim();
    return trimmed.startsWith('##') ||
           trimmed.startsWith('###') ||
           trimmed.startsWith('- ') ||
           trimmed.startsWith('* ');
  }).length;
}

/**
 * Get output file path for a format
 */
function getOutputPath(format, outputDir) {
  const fileNames = {
    'claude-md': 'CLAUDE.md',
    'cursorrules': '.cursorrules',
    'agents-md': 'AGENTS.md',
    'copilot': '.github/copilot-instructions.md',
  };

  const fileName = fileNames[format];
  if (!fileName) return null;

  if (format === 'copilot') {
    // Ensure .github directory exists
    const githubDir = path.join(outputDir, '.github');
    if (!fs.existsSync(githubDir)) {
      fs.mkdirSync(githubDir, { recursive: true });
    }
  }

  return path.join(outputDir, fileName);
}

/**
 * Write generated file to disk
 */
function writeFile(filePath, content, force, quiet) {
  // Check if file exists
  if (fs.existsSync(filePath) && !force) {
    console.log(colors.yellow(`⚠ ${path.basename(filePath)} already exists, use --force to overwrite`));
    return false;
  }

  // Write file
  fs.writeFileSync(filePath, content, 'utf8');

  if (!quiet) {
    const ruleCount = countRules(content);
    console.log(colors.green(`✓ Created ${colors.bold(path.basename(filePath))} (${ruleCount} rules)`));
  }

  return true;
}

/**
 * Main CLI program
 */
const program = new Command();

program
  .name('rulesforge')
  .description('Analyze any codebase and generate optimized AI coding rules for Claude Code, Cursor, Copilot, and more')
  .version(packageJson.version)
  .argument('[path]', 'Project directory to scan', '.')
  .option('--format <formats>', 'Output formats (comma-separated: claude-md,cursorrules,agents-md,copilot)', 'claude-md,cursorrules,agents-md,copilot')
  .option('--dry-run', 'Preview generated content without writing files')
  .option('--diff', 'Show what would change in existing files')
  .option('--output <dir>', 'Output directory (default: project root)')
  .option('--force', 'Overwrite existing files without asking')
  .option('--quiet', 'Minimal output')
  .option('--json', 'Output scan results as JSON')
  .action(async (projectPath, options) => {
    try {
      // Check if scanner/generators are available
      if (!modulesAvailable) {
        console.error(colors.red('Error: Scanner or generators not found. RulesForge is incomplete.'));
        console.error(colors.dim('The scanner and generator modules need to be built first.'));
        process.exit(1);
      }

      // Resolve project path
      const resolvedPath = path.resolve(projectPath);

      // Check if path exists
      if (!fs.existsSync(resolvedPath)) {
        console.error(colors.red(`Error: Directory not found: ${resolvedPath}`));
        process.exit(1);
      }

      // Check if it's a directory
      const stat = fs.statSync(resolvedPath);
      if (!stat.isDirectory()) {
        console.error(colors.red(`Error: Not a directory: ${resolvedPath}`));
        process.exit(1);
      }

      // Parse formats
      const requestedFormats = options.format.split(',').map(f => f.trim());
      const validFormats = ['claude-md', 'cursorrules', 'agents-md', 'copilot'];
      const formats = requestedFormats.filter(f => validFormats.includes(f));

      if (formats.length === 0) {
        console.error(colors.red('Error: No valid formats specified. Use: claude-md,cursorrules,agents-md,copilot'));
        process.exit(1);
      }

      // Determine output directory
      const outputDir = options.output ? path.resolve(options.output) : resolvedPath;

      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Start scanning
      if (!options.quiet && !options.json) {
        console.log('');
        console.log(colors.bold('RulesForge') + colors.dim(` v${packageJson.version}`));
        console.log('');
      }

      const stopSpinner = options.quiet || options.json ? null : startSpinner(colors.blue(`Scanning ${colors.bold(path.basename(resolvedPath))}`));

      // Scan the project
      let scanResult;
      try {
        scanResult = await scan(resolvedPath);
      } catch (err) {
        if (stopSpinner) stopSpinner();
        console.error(colors.red(`\nError during scan: ${err.message}`));
        if (!options.quiet) {
          console.error(colors.dim(err.stack));
        }
        process.exit(1);
      }

      if (stopSpinner) stopSpinner();

      // Output JSON if requested
      if (options.json) {
        console.log(JSON.stringify(scanResult, null, 2));
        return;
      }

      // Show scan summary
      if (!options.quiet) {
        formatScanSummary(scanResult);
        console.log('');
      }

      // Generate rules
      let generatedFiles;
      try {
        generatedFiles = await generate(scanResult, { formats });
      } catch (err) {
        console.error(colors.red(`Error during generation: ${err.message}`));
        if (!options.quiet) {
          console.error(colors.dim(err.stack));
        }
        process.exit(1);
      }

      // Handle output
      let totalRules = 0;
      let filesWritten = 0;

      for (const format of formats) {
        const content = generatedFiles[format];
        if (!content) {
          console.log(colors.yellow(`⚠ No content generated for ${format}`));
          continue;
        }

        const filePath = getOutputPath(format, outputDir);
        if (!filePath) continue;

        const rules = countRules(content);
        totalRules += rules;

        // Dry run mode
        if (options.dryRun) {
          console.log(colors.bold(`\n=== ${path.basename(filePath)} (${rules} rules) ===\n`));
          console.log(content);
          console.log('');
          continue;
        }

        // Diff mode
        if (options.diff && fs.existsSync(filePath)) {
          const existing = fs.readFileSync(filePath, 'utf8');
          if (existing !== content) {
            console.log(colors.yellow(`⚠ ${path.basename(filePath)} would be updated`));
          } else {
            console.log(colors.dim(`  ${path.basename(filePath)} unchanged`));
          }
          continue;
        }

        // Write file
        const written = writeFile(filePath, content, options.force, options.quiet);
        if (written) filesWritten++;
      }

      // Summary
      if (!options.quiet && !options.dryRun && !options.diff) {
        console.log('');
        console.log(colors.green(`Generated ${colors.bold(filesWritten)} file${filesWritten !== 1 ? 's' : ''} with ${colors.bold(totalRules)} rules total`));
        console.log('');
      }

    } catch (err) {
      console.error(colors.red(`Unexpected error: ${err.message}`));
      if (!options.quiet) {
        console.error(colors.dim(err.stack));
      }
      process.exit(1);
    }
  });

program.parse();
