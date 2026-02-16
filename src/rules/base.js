/**
 * Base rules that apply to any project
 */

function getBaseRules(scanResult) {
  const rules = [
    "Follow existing code conventions — do not introduce new patterns without explicit discussion",
    "Write tests for new functionality using the project's existing test framework and patterns",
    "Do not modify files outside the scope of the current task",
    "Prefer editing existing files over creating new ones — follow the existing project structure",
    "Never commit hardcoded secrets, API keys, or credentials — use environment variables",
    "Validate all user inputs and sanitize data before processing",
    "Handle errors gracefully with appropriate error messages and logging",
    "Write clear, descriptive variable and function names — avoid abbreviations unless conventional",
    "Add comments only when the code's intent is not self-evident",
    "Keep functions focused on a single responsibility",
    "Avoid premature optimization — write clear code first, optimize only when needed",
  ];

  // Add convention enforcement rules
  if (scanResult.conventions) {
    const conv = scanResult.conventions;

    if (conv.naming === 'camelCase') {
      rules.push("Use camelCase for variable and function names");
    } else if (conv.naming === 'snake_case') {
      rules.push("Use snake_case for variable and function names");
    }

    if (conv.fileNaming === 'kebab-case') {
      rules.push("Name files using kebab-case (e.g., my-component.js)");
    } else if (conv.fileNaming === 'camelCase') {
      rules.push("Name files using camelCase (e.g., myComponent.js)");
    } else if (conv.fileNaming === 'PascalCase') {
      rules.push("Name files using PascalCase (e.g., MyComponent.js)");
    }

    if (conv.semicolons === true) {
      rules.push("Always use semicolons at the end of statements");
    } else if (conv.semicolons === false) {
      rules.push("Do not use semicolons (this project follows a no-semicolon style)");
    }

    if (conv.quotes === 'single') {
      rules.push("Use single quotes for strings");
    } else if (conv.quotes === 'double') {
      rules.push("Use double quotes for strings");
    }

    if (conv.imports === 'absolute' || conv.imports === 'aliases') {
      rules.push("Use absolute imports or path aliases — avoid relative imports like '../../'");
    } else if (conv.imports === 'relative') {
      rules.push("Use relative imports — follow the existing import patterns");
    }
  }

  // Add linter/formatter rules
  if (scanResult.linter === 'eslint') {
    rules.push("Run eslint before committing — fix all linting errors");
  } else if (scanResult.linter === 'biome') {
    rules.push("Run biome lint before committing — fix all linting errors");
  }

  if (scanResult.formatter === 'prettier') {
    rules.push("Format code with prettier before committing");
  } else if (scanResult.formatter === 'biome') {
    rules.push("Format code with biome format before committing");
  }

  return rules;
}

module.exports = {
  getBaseRules,
};
