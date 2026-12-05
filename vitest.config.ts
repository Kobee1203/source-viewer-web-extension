import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'packages/*/tests/**/*.test.ts'],
    clearMocks: true,
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    pool: 'vmThreads',
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@@': resolve(__dirname, '.'),
      '#i18n': resolve(__dirname, './.wxt/i18n/index.ts'),
      '#imports': resolve(__dirname, './tests/helpers/wxtImports.ts'),
    },
  },
});
