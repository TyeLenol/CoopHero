// Checks that every in-page link (#id) points to an element that exists,
// and every local file referenced by href/src exists in the repo.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const files = process.argv.slice(2);
let failures = 0;

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(ref) || ref === '#') continue;

    if (ref.startsWith('#')) {
      if (!ids.has(ref.slice(1))) {
        console.error(`${file}: link "${ref}" has no element with id="${ref.slice(1)}"`);
        failures++;
      }
      continue;
    }

    const path = join(dirname(file), ref.split(/[?#]/)[0]);
    if (!existsSync(path)) {
      console.error(`${file}: referenced file "${ref}" does not exist`);
      failures++;
    }
  }
}

if (failures) {
  console.error(`\n${failures} broken link(s) found.`);
  process.exit(1);
}
console.log(`Links OK in ${files.join(', ')}`);
