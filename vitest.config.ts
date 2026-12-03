import { defineConfig } from 'vitest/config';

const database = process.env.DATABASE_NAME ?? 'task_tracker';
process.env.DATABASE_NAME = database.endsWith('_test') ? database : `${database}_test`;

export default defineConfig({
  resolve: { conditions: ['source'] },
  ssr: { resolve: { conditions: ['source'] } },
  test: {
    globals: true,
    include: ['test/**/*.spec.ts'],
    globalSetup: ['test/support/global-setup.ts'],
    fileParallelism: false,
  },
});
