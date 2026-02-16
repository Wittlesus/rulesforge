/**
 * React-specific rules
 */

function getReactRules(scanResult) {
  const hasReact = scanResult.frameworks.some(f => f.name === 'react');
  if (!hasReact) return [];

  const rules = [
    "Prefer functional components over class components",
    "Use hooks (useState, useEffect, etc.) following the Rules of Hooks — only call at top level, only in React functions",
    "Always provide key prop when rendering lists — use stable, unique IDs, not array indices",
    "Extract complex logic into custom hooks for reusability and testability",
    "Use useCallback for functions passed to child components to prevent unnecessary re-renders",
    "Use useMemo for expensive computations that don't need to run on every render",
    "Avoid mutating state directly — always use setState or state update functions",
    "Clean up side effects in useEffect by returning a cleanup function",
  ];

  // Styling conventions
  const hasTailwind = scanResult.dependencies.some(d => d.name === 'tailwindcss');
  const hasCSSModules = scanResult.structure.hasTests; // rough heuristic
  const hasStyledComponents = scanResult.dependencies.some(d => d.name === 'styled-components');

  if (hasTailwind) {
    rules.push("Use Tailwind CSS classes for styling — avoid inline styles and CSS-in-JS for this project");
  } else if (hasStyledComponents) {
    rules.push("Use styled-components for component styling following the existing pattern");
  } else if (hasCSSModules) {
    rules.push("Use CSS Modules for component styles if the pattern exists in the codebase");
  }

  // Component naming
  rules.push("Name components with PascalCase and place them in appropriately named files");

  // Props
  rules.push("Destructure props at the component signature for clarity");

  // React 18+ features
  const reactVersion = scanResult.dependencies.find(d => d.name === 'react')?.version;
  if (reactVersion && reactVersion.startsWith('18')) {
    rules.push("Use concurrent features (useTransition, useDeferredValue) for expensive updates when appropriate");
  }

  return rules;
}

module.exports = {
  getReactRules,
};
