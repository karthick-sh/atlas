import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: {
    target: 'node16'
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    testTimeout: 30000, // 30 seconds timeout for database operations
  },
});
