// Determinism check: two MAKEFUN_OUTPUT_DIR runs produce byte-identical dossiers.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const a = join(root, 'out-a');
const b = join(root, 'out-b');
for (const dir of [a, b]) rmSync(dir, { recursive: true, force: true });
for (const dir of [a, b]) {
  execFileSync(process.execPath, ['main.ts'], {
    cwd: root,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
    stdio: 'inherit',
  });
}
const da = readFileSync(join(a, 'dossier.json'));
const db = readFileSync(join(b, 'dossier.json'));
if (!da.equals(db)) {
  console.error('FAIL: dossier.json differs between runs');
  process.exit(1);
}
console.log(`PASS: two runs byte-identical (${da.length} bytes)`);
