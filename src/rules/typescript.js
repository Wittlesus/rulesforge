/**
 * TypeScript-specific rules
 */

function getTypescriptRules(scanResult) {
  const hasTypeScript = scanResult.languages.some(l => l.name === 'typescript');
  if (!hasTypeScript) return [];

  const rules = [
    "Avoid using 'any' type — use 'unknown' if the type is truly unknown and narrow it with type guards",
    "Prefer interface for object shapes and type for unions, intersections, and computed types",
    "Use strict TypeScript config — enable strict, noImplicitAny, strictNullChecks",
    "Define return types for functions explicitly — don't rely solely on type inference",
    "Use readonly for immutable properties and ReadonlyArray for immutable arrays",
    "Prefer type guards (typeof, instanceof, in) over type assertions for narrowing types",
    "Use generics to write reusable, type-safe functions and components",
    "Avoid non-null assertion operator (!) unless you are certain the value is not null/undefined",
  ];

  // React + TypeScript specific
  const hasReact = scanResult.frameworks.some(f => f.name === 'react');
  if (hasReact) {
    rules.push("Use React.FC or explicit typing for component props — avoid implicit any on props");
    rules.push("Define prop types inline or as separate interface/type above the component");
    rules.push("Use event types from React (React.ChangeEvent, React.MouseEvent, etc.)");
  }

  // Node + TypeScript specific
  const hasNode = scanResult.frameworks.some(f =>
    ['express', 'fastify', 'nestjs'].includes(f.name)
  );
  if (hasNode) {
    rules.push("Use @types/* packages for third-party libraries that lack built-in types");
    rules.push("Type your API routes with proper Request and Response types");
  }

  return rules;
}

module.exports = {
  getTypescriptRules,
};
