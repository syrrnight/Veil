/**
 * Verifies that public product names, bundle identifiers, binary names, and
 * required brand assets remain consistent across the frontend, Tauri, and CLI
 * entry points.
 *
 * Run with `pnpm check:identity`. The command throws with the mismatched field
 * or missing asset when a product identity regression is detected.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

function readJson(relativePath) {
  return JSON.parse(readFileSync(join(projectRoot, relativePath), 'utf8'));
}

function readText(relativePath) {
  return readFileSync(join(projectRoot, relativePath), 'utf8');
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label} must be ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}.`);
  }
}

function assertContains(content, expected, label) {
  if (!content.includes(expected)) {
    throw new Error(`${label} must contain ${JSON.stringify(expected)}.`);
  }
}

function assertExists(relativePath) {
  if (!existsSync(join(projectRoot, relativePath))) {
    throw new Error(`Required product asset is missing: ${relativePath}.`);
  }
}

const packageJson = readJson('package.json');
const tauriConfig = readJson('src-tauri/tauri.conf.json');
const tauriManifest = readText('src-tauri/Cargo.toml');
const cliManifest = readText('src-tauri/crates/veil-cli/Cargo.toml');
const readme = readText('README.md');
const indexHtml = readText('index.html');
const tauriLibrary = readText('src-tauri/src/lib.rs');
const coreLibrary = readText('src-tauri/crates/veil-core/src/lib.rs');
const tauriMain = readText('src-tauri/src/main.rs');
const macosChangeTracking = readText('src-tauri/crates/veil-platform/src/macos/change_tracking.rs');

assertEqual(packageJson.name, 'veil', 'npm package name');
assertEqual(tauriConfig.productName, 'Veil', 'Tauri product name');
assertEqual(tauriConfig.identifier, 'app.veil.desktop', 'Tauri bundle identifier');
assertContains(
  coreLibrary,
  'pub const APPLICATION_IDENTIFIER: &str = "app.veil.desktop";',
  'Core application identifier'
);
assertEqual(tauriConfig.mainBinaryName, 'Veil', 'Tauri binary name');
assertEqual(tauriConfig.app?.windows?.[0]?.title, 'Veil', 'main window title');

assertContains(tauriManifest, 'name = "veil"', 'Tauri package manifest');
assertContains(tauriManifest, 'name = "veil_lib"', 'Tauri library manifest');
assertContains(cliManifest, 'name = "veil-cli"', 'CLI package manifest');
assertContains(cliManifest, 'name = "veil"', 'CLI binary manifest');

assertExists('public/veil.png');
assertExists('public/veil.svg');
assertExists('src/components/icons/veil-mark.vue');

assertContains(readme, 'veil clean', 'README CLI usage');
assertContains(indexHtml, 'Veil', 'HTML application shell');
assertContains(tauriLibrary, 'Veil', 'Tauri library');
assertContains(tauriMain, 'veil_lib', 'Tauri entry point');
assertContains(macosChangeTracking, 'app.veil.cache-dirty-monitor', 'macOS cache monitor identity');

console.log('Product identity is consistent.');
