/**
 * Python-specific rules
 */

function getPythonRules(scanResult) {
  const hasPython = scanResult.languages.some(l => l.name === 'python');
  if (!hasPython) return [];

  const rules = [
    "Follow PEP 8 style guide — use snake_case for functions/variables, PascalCase for classes",
    "Use type hints for function signatures (PEP 484) — helps with documentation and catching bugs",
    "Write docstrings for modules, classes, and functions using triple quotes",
    "Use f-strings for string formatting — avoid % formatting and .format() when possible",
    "Use list/dict comprehensions for simple transformations — they're more Pythonic and readable",
    "Follow import order: standard library, third-party packages, local modules — separate with blank lines",
    "Use context managers (with statement) for resource management (files, connections, locks)",
    "Raise specific exceptions, not generic Exception — define custom exceptions when appropriate",
    "Use pathlib.Path for file paths instead of os.path — more intuitive and cross-platform",
  ];

  // Virtual environment
  rules.push("Use virtual environments (venv, poetry, pipenv) — never install packages globally");

  // Testing
  const hasPytest = scanResult.devDependencies?.some(d => d.name === 'pytest') ||
                    scanResult.dependencies?.some(d => d.name === 'pytest');
  if (hasPytest) {
    rules.push("Write tests using pytest — use fixtures for setup and parametrize for test variations");
  }

  // Flask
  const hasFlask = scanResult.frameworks.some(f => f.name === 'flask');
  if (hasFlask) {
    rules.push("Use Flask blueprints to organize routes by resource");
    rules.push("Use Flask's application factory pattern for better testability");
    rules.push("Handle errors with @app.errorhandler decorators");
  }

  // Django
  const hasDjango = scanResult.frameworks.some(f => f.name === 'django');
  if (hasDjango) {
    rules.push("Follow Django's MVT pattern — keep views thin and logic in models or services");
    rules.push("Use Django ORM query methods — avoid raw SQL unless necessary");
    rules.push("Use Django forms for validation and data cleaning");
    rules.push("Always use Django's CSRF protection for forms");
  }

  // FastAPI
  const hasFastAPI = scanResult.frameworks.some(f => f.name === 'fastapi');
  if (hasFastAPI) {
    rules.push("Use Pydantic models for request/response validation — leverage FastAPI's automatic validation");
    rules.push("Use async/await for I/O operations to maximize performance");
    rules.push("Define dependency injection using Depends() for reusable logic");
  }

  // Async
  const hasAsyncio = scanResult.dependencies?.some(d => d.name === 'asyncio') ||
                     scanResult.dependencies?.some(d => d.name === 'aiohttp') ||
                     hasFastAPI;
  if (hasAsyncio) {
    rules.push("Use async/await consistently — don't mix async and sync code without proper handling");
  }

  return rules;
}

module.exports = {
  getPythonRules,
};
