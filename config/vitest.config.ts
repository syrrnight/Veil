import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));

export default defineConfig({
  root: projectRoot,
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(projectRoot, 'src'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // Vue and happy-dom suites are CPU- and memory-intensive. Capping file workers keeps
    // interaction tests within their real five-second contract on high-core development hosts.
    maxWorkers: 4,
    coverage: {
      provider: 'v8',
      // Include every production TypeScript module so unimported files cannot
      // inflate the result. Stateful Vue dialogs are verified through mounted
      // interaction tests; generated render functions are intentionally kept
      // out of this logic-oriented threshold.
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/**/*.d.ts', 'src/components/ui/**', 'src/components/icons/**'],
      reporter: ['text-summary', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      // Rounded baseline floors stop meaningful regressions without coupling CI to exact
      // instrumentation counts. Raise them deliberately as additional production paths gain
      // focused tests.
      thresholds: {
        statements: 75,
        branches: 69,
        functions: 87,
        lines: 77,
      },
    },
  },
});
