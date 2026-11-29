// Publish the files Seven Havens' canyon loads (its public/assets tex/, sky/ and telescope/: the buildings' and the
// land's textures, the Milky Way, the stars) to R2 for Ember Havens (worlds/eric-ember-havens). The vendored code
// (worlds/eric-ember-havens/havens, scripts/havens-sync.mjs) asks for them under one root (its util/assets.ts:
// `${root}/tex/foo.webp`), so the whole set goes up under one content address: objects/<sha256 of the set>/<path>,
// immutable, a new address whenever any file changes. The root is committed in worlds/eric-ember-havens/havensAssets.json.
//   node scripts/publish-havens-assets.mjs [path to Seven Havens' public/assets]
//   node scripts/publish-havens-assets.mjs --check
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MAP = join(ROOT, 'worlds', 'eric-ember-havens', 'havensAssets.json');
const BUCKET = 'portalverse-assets';
const ORIGIN = 'https://portalverse-assets.ericrius1.workers.dev/';
const TYPES = { '.webp': 'image/webp', '.bin': 'application/octet-stream', '.png': 'image/png', '.json': 'application/json' };
const DIRS = ['tex', 'sky', 'telescope'];

const run = (args) => new Promise((ok, fail) => {
  const p = spawn('npx', ['-y', 'wrangler@4.158.0', ...args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
  p.on('close', (code) => (code === 0 ? ok(out) : fail(new Error(out.trim().split('\n').slice(-3).join(' ')))));
});

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

if (process.argv.includes('--check')) {
  const { root, files } = JSON.parse(readFileSync(MAP, 'utf8'));
  let bad = 0;
  for (const f of files) {
    let r = null;
    for (let attempt = 0; attempt < 3 && !r?.ok; attempt++) r = await fetch(`${root}/${f}`, { method: 'HEAD' }).catch(() => null);
    if (!r?.ok) { bad++; console.log(`  ${f} -> ${r ? r.status : 'unreachable'}`); }
  }
  console.log(bad ? `${bad} missing` : `all ${files.length} files are on R2`);
  process.exit(bad ? 1 : 0);
}

const SRC = resolve(process.argv[2] ?? join(ROOT, '..', 'sevenhavens', 'public', 'assets'));
const files = DIRS.filter((d) => existsSync(join(SRC, d))).flatMap((d) => walk(join(SRC, d)))
  .map((p) => relative(SRC, p).split('\\').join('/'))
  .filter((f) => TYPES[extname(f)])
  .sort();
// the set's address: every path and its bytes' hash
const set = createHash('sha256');
for (const f of files) set.update(`${f}\0${createHash('sha256').update(readFileSync(join(SRC, f))).digest('hex')}\n`);
const prefix = `objects/${set.digest('hex')}`;
const root = ORIGIN + prefix;
const prev = existsSync(MAP) ? JSON.parse(readFileSync(MAP, 'utf8')) : null;
if (prev?.root === root) { console.log(`unchanged: ${root}`); process.exit(0); }
for (const f of files) {
  await run(['r2', 'object', 'put', `${BUCKET}/${prefix}/${f}`, '--file', join(SRC, f), '--content-type', TYPES[extname(f)],
    '--cache-control', 'public, max-age=31536000, immutable', '--remote']);
  console.log(`  ${f}`);
}
writeFileSync(MAP, JSON.stringify({ root, files }, null, 2) + '\n');
console.log(`root: ${root} (${files.length} files) -> ${relative(ROOT, MAP)}`);
