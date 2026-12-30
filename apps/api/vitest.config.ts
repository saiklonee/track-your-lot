import { defineConfig } from 'vitest/config';

export default defineConfig({
  // The database can be far away or just waking up, and the tests take turns on it.
  test: { testTimeout: 20_000, fileParallelism: false },
});
