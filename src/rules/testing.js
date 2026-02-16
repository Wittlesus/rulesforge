/**
 * Testing framework-specific rules
 */

function getTestingRules(scanResult) {
  const { testFramework, structure } = scanResult;
  if (!testFramework && !structure.hasTests) return [];

  const rules = [
    "Write tests for all new features and bug fixes",
    "Follow the Arrange-Act-Assert (AAA) pattern — organize tests into setup, execution, and verification",
    "Test behavior, not implementation — tests should not break when refactoring internal logic",
    "Use descriptive test names that explain what is being tested and the expected outcome",
    "Keep tests isolated — each test should be independent and not rely on other tests",
    "Mock external dependencies (APIs, databases) to keep tests fast and reliable",
    "Avoid testing framework internals — test your own code",
  ];

  // Jest-specific
  if (testFramework === 'jest') {
    rules.push("Use Jest's built-in matchers (toEqual, toBe, toContain, etc.) for readable assertions");
    rules.push("Use describe blocks to group related tests and beforeEach/afterEach for setup/teardown");
    rules.push("Mock modules with jest.mock() at the top of the file, before imports");
    rules.push("Use jest.fn() for function mocks and spy on implementation with jest.spyOn()");
    rules.push("Test async code with async/await or return promises — don't forget to await assertions");
  }

  // Vitest-specific
  if (testFramework === 'vitest') {
    rules.push("Use Vitest's built-in matchers (toEqual, toBe, toContain, etc.) for readable assertions");
    rules.push("Use describe blocks to group related tests and beforeEach/afterEach for setup/teardown");
    rules.push("Mock modules with vi.mock() and functions with vi.fn()");
    rules.push("Leverage Vitest's fast watch mode during development");
    rules.push("Test async code with async/await or return promises — don't forget to await assertions");
  }

  // Mocha-specific
  if (testFramework === 'mocha') {
    rules.push("Use assertion library (chai, assert) for test assertions");
    rules.push("Use describe blocks to group related tests and before/after hooks for setup/teardown");
    rules.push("Test async code by returning promises or using async/await");
    rules.push("Use --exit flag if tests hang due to open connections");
  }

  // Node test runner
  if (testFramework === 'node:test') {
    rules.push("Use Node's built-in assert module for assertions");
    rules.push("Use test.describe() for grouping and test.before/test.after for setup/teardown");
    rules.push("Test async code with async/await");
  }

  // React Testing Library
  const hasRTL = scanResult.devDependencies?.some(d =>
    d.name === '@testing-library/react'
  );
  if (hasRTL) {
    rules.push("Query by accessible roles and labels (getByRole, getByLabelText) — avoid testing implementation details");
    rules.push("Use userEvent over fireEvent for simulating user interactions");
    rules.push("Wait for async changes with waitFor, findBy queries, or waitForElementToBeRemoved");
    rules.push("Don't test implementation details like component state or internal methods");
  }

  // Coverage
  if (structure.hasCI) {
    rules.push("Maintain test coverage above 80% for critical business logic");
    rules.push("Run tests in CI before merging — ensure all tests pass");
  }

  return rules;
}

module.exports = {
  getTestingRules,
};
