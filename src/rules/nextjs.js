/**
 * Next.js-specific rules
 */

function getNextjsRules(scanResult) {
  const hasNextJS = scanResult.frameworks.some(f => f.name === 'nextjs');
  if (!hasNextJS) return [];

  const rules = [];
  const nextVersion = scanResult.frameworks.find(f => f.name === 'nextjs')?.version;

  // Detect App Router vs Pages Router
  const hasAppRouter = scanResult.structure.entryPoints.some(e => e.includes('/app/'));
  const hasPagesRouter = scanResult.structure.entryPoints.some(e => e.includes('/pages/'));

  if (hasAppRouter) {
    rules.push("Follow App Router conventions — use app/ directory structure with layout.js, page.js, loading.js, error.js");
    rules.push("Mark client-only components with 'use client' directive — all components are Server Components by default");
    rules.push("Use Server Components by default for better performance — only use Client Components when needed for interactivity");
    rules.push("Use Server Actions for mutations — define with 'use server' directive");
    rules.push("Generate metadata using the Metadata API (generateMetadata or static metadata export)");
    rules.push("Use loading.js for Suspense fallbacks and error.js for error boundaries");
    rules.push("Organize routes with folders — each folder with page.js becomes a route");
    rules.push("Use route groups (folders) for organizing without affecting URL structure");
  } else if (hasPagesRouter) {
    rules.push("Follow Pages Router conventions — use pages/ directory where each file is a route");
    rules.push("Use getServerSideProps for server-side rendering and getStaticProps for static generation");
    rules.push("Use getStaticPaths with getStaticProps for dynamic routes");
    rules.push("API routes go in pages/api/ — each file exports a handler function");
  }

  // Universal Next.js rules
  rules.push("Use next/image for all images to get automatic optimization and lazy loading");
  rules.push("Use next/link for internal navigation to enable client-side routing");
  rules.push("Use next/font for font optimization — avoid loading fonts from external CDNs");
  rules.push("Avoid fetching API routes from the same app — call data functions directly in Server Components");
  rules.push("Set proper caching and revalidation strategies for data fetching");

  // Environment variables
  rules.push("Use NEXT_PUBLIC_ prefix for environment variables that need to be exposed to the browser");

  // Performance
  rules.push("Use dynamic imports with next/dynamic for code splitting large components");
  rules.push("Implement proper loading states to improve perceived performance");

  return rules;
}

module.exports = {
  getNextjsRules,
};
