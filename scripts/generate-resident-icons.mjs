import { mkdtempSync, writeFileSync, mkdirSync, copyFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const temporaryRoot = resolve(tmpdir());
const temporary = resolve(mkdtempSync(join(temporaryRoot, 'veil-icons-')));
if (!temporary.startsWith(temporaryRoot + sep)) {
  throw new Error('Temporary icon output escaped the system temporary directory.');
}
const output = join(root, 'src-tauri/icons');
const cli = join(root, 'node_modules/@tauri-apps/cli/tauri.js');
const colorSource = join(root, 'public/veil.svg');
const templateSource = join(root, 'public/veil-tray.svg');

function generate(input, directory, sizes = []) {
  execFileSync(
    process.execPath,
    [cli, 'icon', input, '--output', directory, ...sizes.flatMap(size => ['--png', String(size)])],
    { cwd: root, stdio: 'inherit' }
  );
}

try {
  mkdirSync(output, { recursive: true });
  const templateOutput = join(temporary, 'template');
  const colorOutput = join(temporary, 'color');
  const applicationOutput = join(temporary, 'application');
  generate(templateSource, templateOutput, [36]);
  generate(colorSource, colorOutput, [64]);
  generate(colorSource, applicationOutput);

  copyFileSync(join(templateOutput, '36x36.png'), join(output, 'tray-template.png'));
  copyFileSync(join(colorOutput, '64x64.png'), join(output, 'tray-color.png'));

  const ico = readFileSync(join(applicationOutput, 'icon.ico'));
  const count = ico.readUInt16LE(4);
  const entries = Array.from({ length: count }, (_, index) => ico.subarray(6 + index * 16, 22 + index * 16));
  entries.sort((left, right) => (right[0] || 256) - (left[0] || 256));
  mkdirSync(join(output, 'windows'), { recursive: true });
  writeFileSync(
    join(output, 'windows/icon.ico'),
    Buffer.concat([ico.subarray(0, 6), ...entries, ico.subarray(6 + count * 16)])
  );
  console.log('Generated Veil template, color tray, and Windows icons.');
} finally {
  if (temporary.startsWith(temporaryRoot + sep) && temporary.includes('veil-icons-')) {
    rmSync(temporary, { recursive: true, force: true });
  }
}
