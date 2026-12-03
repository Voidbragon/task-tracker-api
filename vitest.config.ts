import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['test/**/*.spec.ts'],
    globalSetup: ['test/support/global-setup.ts'],
    fileParallelism: false,
  },
});
