# Project settings

These files tell the tools how to build, type-check, lint, and run Veil's tests.

- `vite.config.ts` builds the main window and the smaller tray, memory, and monitor windows.
- `vitest.config.ts` points the test runner at the frontend tests.
- `eslint.config.js` sets the code rules.
- `tsconfig.app.json` and `tsconfig.node.json` check the app and build tools.

Small root shims let tools and editors find the settings automatically.
