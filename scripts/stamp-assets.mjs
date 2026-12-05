// Adds a version stamp to every local script and stylesheet link, e.g.
// assets/js/houses.js?v=3f9a1c2b. The stamp is a hash of the file, so it
// changes exactly when the file does and browsers fetch the new copy
// instead of mixing an old file with new ones.
//
//   node scripts/stamp-assets.mjs           update the stamps in *.html
//   node scripts/stamp-assets.mjs --check   fail if any stamp is out of date
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const check = process.argv.includes('--check');
const hashes = new Map();
const hashOf = (path) => {
  if (!hashes.has(path)) {
    hashes.set(path, createHash('sha1').update(readFileSync(path)).digest('hex').slice(0, 8));
  }
  return hashes.get(path);
};

const stale = [];
for (const file of readdirSync('.').filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  const next = html.replace(
    /(\s(?:src|href)=")(assets\/[^"?#]+\.(?:js|css))(?:\?v=[0-9a-f]*)?"/g,
    (_, attr, path) => `${attr}${path}?v=${hashOf(path)}"`,
  );
  if (next === html) continue;
  if (check) stale.push(file);
  else writeFileSync(file, next);
}

if (stale.length) {
  console.error(`Out-of-date asset stamps in ${stale.join(', ')}. Run: npm run stamp`);
  process.exit(1);
}
console.log(check ? 'Asset stamps up to date' : 'Asset stamps updated');
