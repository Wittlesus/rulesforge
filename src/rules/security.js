/**
 * Security rules tailored to detected stack
 */

function getSecurityRules(scanResult) {
  const rules = [];
  const hasWeb = scanResult.frameworks.some(f =>
    ['nextjs', 'express', 'fastify', 'react', 'vue', 'svelte'].includes(f.name)
  );
  const hasBackend = scanResult.frameworks.some(f =>
    ['express', 'fastify', 'nestjs', 'flask', 'django', 'fastapi'].includes(f.name)
  );
  const hasPython = scanResult.languages.some(l => l.name === 'python');
  const hasJs = scanResult.languages.some(l => ['javascript', 'typescript'].includes(l.name));
  const hasDatabase = scanResult.dependencies.some(d =>
    ['pg', 'mysql2', 'mongodb', 'mongoose', 'prisma', '@prisma/client', 'sequelize', 'typeorm'].includes(d.name)
  );

  // Universal security rules
  rules.push("Never commit .env files, API keys, or credentials — add them to .gitignore");
  rules.push("Use environment variables for all configuration and secrets");

  // Web-specific security
  if (hasWeb) {
    rules.push("Sanitize all user input to prevent XSS attacks — escape HTML in user-generated content");
    rules.push("Set appropriate CORS policies — do not use wildcard origins in production");
    rules.push("Use HTTPS in production and set Secure flag on cookies");
  }

  // Backend-specific security
  if (hasBackend) {
    rules.push("Validate and sanitize all request parameters and body data");
    rules.push("Implement rate limiting on API endpoints to prevent abuse");
    rules.push("Use proper authentication and authorization checks before accessing protected resources");
    rules.push("Log security events but never log sensitive data (passwords, tokens, credit cards)");
  }

  // Database security
  if (hasDatabase) {
    rules.push("Use parameterized queries or ORM methods to prevent SQL injection — never concatenate user input into queries");
    rules.push("Apply principle of least privilege to database credentials");
  }

  // JavaScript/Node.js specific
  if (hasJs) {
    rules.push("Regularly audit dependencies and fix vulnerabilities");
    rules.push("Avoid code execution functions with user input — prefer safe data parsing");
    rules.push("Validate JWT tokens properly and check expiration");
  }

  // Python specific
  if (hasPython) {
    rules.push("Use safety or pip-audit to check for vulnerable dependencies");
    rules.push("Avoid unsafe serialization with untrusted data — prefer JSON");
    rules.push("Use secrets module for generating tokens, not random");
  }

  // Next.js specific
  if (scanResult.frameworks.some(f => f.name === 'nextjs')) {
    rules.push("Use Next.js API routes with proper method checks and CSRF protection");
    rules.push("Server Actions must validate input and handle errors — they are publicly accessible endpoints");
  }

  // React specific
  if (scanResult.frameworks.some(f => f.name === 'react')) {
    rules.push("Never inject raw HTML with unsanitized user input");
  }

  return rules;
}

module.exports = {
  getSecurityRules,
};
