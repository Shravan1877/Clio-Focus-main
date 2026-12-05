// Render tests for the preview app: draws <Clio /> with every item, off the phone.
// The kit's own logic tests live in ../test (npm test at the repo root).
module.exports = {
  preset: 'jest-expo',
  rootDir: __dirname,
  roots: ['<rootDir>/__tests__'],
  testMatch: ['**/*.test.tsx'],
  moduleNameMapper: { '^clio-cosmetics$': '<rootDir>/../src/index.ts' },
  resolver: '<rootDir>/__tests__/resolver.js',
  setupFiles: ['<rootDir>/__tests__/setup.js'],
  // jest-expo's own list, plus uuid (published as ES modules only).
  transformIgnorePatterns: require('jest-expo/jest-preset').transformIgnorePatterns.map((p) =>
    p.startsWith('/node_modules/(?!(') ? p.replace('/node_modules/(?!(', '/node_modules/(?!(uuid|') : p,
  ),
};
