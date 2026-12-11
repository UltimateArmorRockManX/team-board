import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { include: ['client/src/**/*.test.{ts,tsx}', 'session08/bug-hunt/tests/*.test.js'],
    environment: 'jsdom', fileParallelism: false },
  esbuild: { jsx: 'automatic' },
});
