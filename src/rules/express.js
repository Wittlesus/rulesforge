/**
 * Express.js-specific rules
 */

function getExpressRules(scanResult) {
  const hasExpress = scanResult.frameworks.some(f => f.name === 'express');
  if (!hasExpress) return [];

  const rules = [
    "Organize routes by resource (e.g., routes/users.js, routes/posts.js) — avoid monolithic route files",
    "Use middleware for cross-cutting concerns (auth, logging, validation) — keep route handlers focused",
    "Always define error handling middleware last with 4 parameters (err, req, res, next)",
    "Wrap async route handlers to catch errors — use express-async-handler or try/catch with next(err)",
    "Set appropriate HTTP status codes (200, 201, 400, 401, 403, 404, 500) — don't always use 200",
    "Validate request body and query parameters before processing — use express-validator or joi",
    "Use router.route() to chain methods for the same path (e.g., .get().post().put())",
    "Separate business logic from route handlers — keep handlers thin and delegate to service layer",
  ];

  // Security middleware
  const hasHelmet = scanResult.dependencies.some(d => d.name === 'helmet');
  if (hasHelmet) {
    rules.push("Use helmet() middleware to set security headers");
  } else {
    rules.push("Consider adding helmet middleware for security headers");
  }

  // CORS
  const hasCors = scanResult.dependencies.some(d => d.name === 'cors');
  if (hasCors) {
    rules.push("Configure CORS properly — specify allowed origins, don't use wildcard in production");
  }

  // Body parsing
  rules.push("Use express.json() and express.urlencoded() for parsing request bodies");

  // Environment
  rules.push("Use environment variables for port, database URLs, and API keys — never hardcode");

  return rules;
}

module.exports = {
  getExpressRules,
};
