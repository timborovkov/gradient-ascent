// node test/all.js : checks the lessons, labs, links between them and the generated pages.
const assert = require('assert'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { WORLDS, PARTS, TOPICS, LABS, FIG, LIB } = require('../tools/content.js'), SITE = path.join(__dirname, '../site');
assert.equal(WORLDS.length, 19); assert.equal(Object.keys(TOPICS).length, 133); assert.equal(PARTS.length, 7);
for (const t of Object.values(TOPICS)) {
  assert(t.name && t.f && t.read && t.text && t.ex && t.q && t.why, t.id + ' is missing text');
  assert(t.o.length === 3 && t.o.every(Boolean) && new Set(t.o).size === 3, t.id + ' needs three different non-empty answers');
  assert(FIG[t.id]?.[0], t.id + ' has no illustration');
}
for (const w of WORLDS) {
  const L = LABS[w.id]; for (const k of ['title', 'how', 'mission', 'hint', 'why', 'make']) assert(L[k], `lab ${w.id} has no ${k}`);
  for (const k of w.res) assert(LIB[k], `island ${w.id} points to an unknown book: ${k}`);
}
console.log('19 labs and 133 lessons are complete');
execFileSync(process.execPath, [path.join(__dirname, '../tools/build-pages.js'), '--check'], { stdio: 'inherit' });
/* every link inside the site leads somewhere, and every page has one title, description, canonical address and valid structured data */
const pages = fs.readdirSync(SITE, { recursive: true }).filter(f => f.endsWith('.html')), titles = new Set();
for (const f of pages) {
  const h = fs.readFileSync(path.join(SITE, f), 'utf8'), one = r => { const m = h.match(new RegExp(r, 'g')) || []; assert.equal(m.length, 1, `${f}: ${m.length} × ${r}`); return m[0]; };
  const t = one('<title>[^<]+</title>'); assert(!titles.has(t), 'two pages share ' + t); titles.add(t); one('<meta name="description"'); one('<link rel="canonical"'); one('<h1>');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, f + ' repeats an id');
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(u)) continue; const [p, hash] = u.split('#');
    if (hash && !p) assert(ids.includes(hash), `${f}: no #${hash}`);
    else if (/^lesson-/.test(hash)) assert(TOPICS[hash.slice(7)], `${f}: ${u}`);
    let to = path.join(SITE, p.startsWith('/') ? p : path.join(path.dirname(f), p)); if (!path.extname(to)) to = path.join(to, 'index.html'); assert(fs.existsSync(to), `${f} links to ${u}, which does not exist`);
  }
}
console.log(pages.length + ' pages checked');
const manifest = JSON.parse(fs.readFileSync(path.join(SITE, 'manifest.webmanifest'), 'utf8'));
assert(manifest.name && manifest.start_url && manifest.display === 'standalone', 'manifest.webmanifest is incomplete');
for (const ic of manifest.icons) assert(fs.existsSync(path.join(SITE, ic.src)), 'manifest icon missing: ' + ic.src);
assert(fs.existsSync(path.join(SITE, 'sw.js')), 'sw.js is missing');
console.log('PWA manifest and service worker checked');
