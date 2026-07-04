/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  // Vite uses esbuild, so Jest transpiles separately via babel-jest.
  // Config is inline here so it doesn't leak into Vite's build.
  transform: {
    '^.+\\.[jt]sx?$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
          '@babel/preset-typescript',
        ],
        // Lets `import.meta` (used by src/api/client.ts) work under Jest.
        plugins: ['babel-plugin-transform-import-meta'],
      },
    ],
  },
  // Stub out CSS imports.
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  testMatch: ['<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}'],
};
