import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Use relative paths for Electron compatibility
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{js,jsx}'],
    testTimeout: 20000, // les combats complets sont longs sur une machine lente
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: { lines: 68, statements: 67, branches: 63, functions: 58 },
    },
  },
});
