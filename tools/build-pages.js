// node tools/build-pages.js : writes a plain page for every subject, plus sitemap.xml, robots.txt, llms.txt and llms-full.txt.
// node tools/build-pages.js --check : fails if what is in site/ is out of date.
const fs = require('fs'), path = require('path');
const { WORLDS, PARTS, LIB, QUESTS, DEPTHS, LABS, FIG } = require('./content.js');
const SITE = path.join(__dirname, '../site'), URL_ = 'https://gradient-ascent.timb.dev/', REPO = 'https://github.com/timborovkov/gradient-ascent', CHECK = process.argv.includes('--check');
const read = f => fs.readFileSync(path.join(SITE, f), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cap = s => s[0].toUpperCase() + s.slice(1);
const lessons = WORLDS.reduce((a, w) => a + w.topics.length, 0), at = w => 'learn/' + slug(w.name) + '/';
const ABOUT = `A free 3D browser game that teaches artificial intelligence from school maths to open research questions: ${WORLDS.length} subjects, each with an interactive 3D lab, and ${lessons} short lessons with an animated illustration and a quiz question. Seven bosses, build projects and spaced review included.`;

const me = { '@type': 'Person', name: 'Tim Borovkov', url: 'https://timb.dev' }, SITE_LD = { '@type': 'WebSite', '@id': URL_ + '#site', name: 'Gradient Ascent', url: URL_ };
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: URL_ + u })) });
const page = ({ url, title, desc, p, trail, h1, lead, go, data, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | Gradient Ascent</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${URL_ + url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="article"><meta property="og:site_name" content="Gradient Ascent"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${URL_ + url}"><meta property="og:image" content="${URL_}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600&family=Josefin+Sans:wght@600;700&family=STIX+Two+Text:ital@1&display=swap">
<link rel="stylesheet" href="/learn/page.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [...data, crumbs(trail)] }).replace(/</g, '\\u003c')}</script>
</head>
<body style="--land:${p.land}">
<header><div class="wrap"><nav aria-label="Where you are">${trail.slice(0, -1).map(([n, u]) => `<a href="/${u}">${esc(n)}</a>`).join('<span aria-hidden="true">/</span>')}</nav><h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p><a class="go" href="/${go[0]}">${esc(go[1])}</a></div></header>
<main class="wrap">
${body}
</main>
<footer class="wrap"><p><a href="/">Gradient Ascent</a>, a free 3D game for learning AI, by <a href="https://timb.dev">Tim Borovkov</a>. <a href="/learn/">All subjects</a>. <a href="${REPO}">Source on GitHub</a>.</p><p>This site uses Google Analytics cookies to count visits. Advertising features are off.</p></footer>
<script src="/analytics.js" async></script>
</body>
</html>
`;
const out = {}, home = ['Gradient Ascent', ''], hub = ['All subjects', 'learn/'];
const res = k => `<li><a href="${LIB[k][2]}">${esc(LIB[k][0])}</a><span>${esc(LIB[k][1])}</span></li>`;
const learning = (name, url, desc, x) => ({ '@type': 'LearningResource', name, description: desc, url: URL_ + url, inLanguage: 'en', isAccessibleForFree: true, license: 'https://opensource.org/license/mit', author: me, isPartOf: { '@id': URL_ + '#site' }, ...x });

for (const w of WORLDS) {
  const p = PARTS[w.part], url = at(w), L = LABS[w.id], n = w.topics.length, near = [WORLDS[w.id - 2], WORLDS[w.id]];
  const desc = `${w.name} for AI, explained in ${n} short lessons with formulas, quiz questions and an interactive 3D lab. Free, no account.`;
  const id = t => slug(t.name).split('-').slice(0, 7).join('-');
  out[url + 'index.html'] = page({ url, title: `${w.name}: ${n} short lessons`, desc, p, trail: [home, hub, [w.name, url]], h1: w.name, lead: w.intro, go: ['#island-' + w.id, 'Open the 3D lab and lessons'],
    data: [learning(w.name, url, desc, { learningResourceType: 'Lesson', position: w.id, teaches: w.topics.map(t => cap(t.name)) }), SITE_LD],
    body: `<section><p class="part">Part ${p.id}, ${esc(p.name)}. Subject ${w.id} of ${WORLDS.length}.</p><h2>Where AI uses this</h2><p>${esc(w.use)}</p><h2>In this subject</h2><ol class="toc">${w.topics.map(t => `<li><a href="#${id(t)}">${esc(cap(t.name))}</a></li>`).join('')}</ol></section>
${w.topics.map(t => `<section id="${id(t)}"><h2>${esc(cap(t.name))}</h2><p class="fx">${esc(t.f)}</p><p class="read"><b>In plain English:</b> ${esc(t.read)}</p><p>${esc(t.text)}</p><p class="ex"><b>Worked example:</b> ${esc(t.ex)}</p><p class="see"><b>In the 3D scene:</b> ${esc(FIG[t.id][0])} <a href="/#lesson-${t.id}">See it move</a></p><details><summary>${esc(t.q)}</summary><p><b>${esc(t.o[0])}.</b> ${esc(t.why)}</p></details></section>`).join('\n')}
<section><h2>Lab: ${esc(L.title)}</h2><p>${esc(L.how)}</p><p><b>Mission.</b> ${esc(L.mission)}</p><p><b>What it shows.</b> ${esc(L.why)}</p><p><a href="/#island-${w.id}">Try the lab</a></p></section>
<section><h2>Study with</h2><ul class="links">${w.res.map(res).join('')}</ul></section>
<nav class="near" aria-label="Neighbouring subjects">${near.map((o, i) => o ? `<a href="/${at(o)}"><small>${i ? 'Next' : 'Previous'}</small>${esc(o.name)}</a>` : '<span></span>').join('')}</nav>` });
}

const FAQ = [
  ['What do I need to know before I start?', 'School maths. The first island refreshes fractions, algebra, functions and logarithms, and later subjects build on it. All islands are open from the start, so you can skip what you know.'],
  ['In what order should I learn AI?', `Mathematics first (foundations, linear algebra, calculus, probability, statistics), then algorithms, optimisation and information theory, then classical AI and machine learning, then neural networks, architectures and generative models. Reinforcement learning, robotics, AI systems and research topics follow. The ${WORLDS.length} subjects here are in that order.`],
  ['How long does it take to learn AI?', `As planning estimates at ten hours a week: ${DEPTHS.map(([n, h, m]) => `${n.toLowerCase()} take${/education/.test(n) ? 's' : ''} around ${h.toLocaleString('en')} hours, or ${m}`).join('; ')}. The game itself is a guide and a memory aid. The hours go into the books, courses and projects it points to.`],
  ['Is it free? Do I need an account?', 'It is free and open source under the MIT licence. There is no account. Progress is saved in your own browser.'],
  ['Does it work on a phone?', 'Yes, in any recent browser on a phone or computer. If 3D is not available, the lessons and quizzes still work.'],
];
out['learn/index.html'] = page({ url: 'learn/', title: `Learn AI step by step: ${WORLDS.length} subjects in order`, desc: `A free AI learning roadmap: ${WORLDS.length} subjects and ${lessons} short lessons, from school maths to deep learning, generative AI and research, in the order to study them.`, p: PARTS[0], trail: [home, hub], h1: 'Learn AI step by step', lead: `${WORLDS.length} subjects and ${lessons} short lessons, in the order to study them. Each is a plain page here and an island in the 3D game.`, go: ['', 'Play the game'],
  data: [{ '@type': 'Course', name: 'Gradient Ascent: artificial intelligence from first principles', description: ABOUT, url: URL_ + 'learn/', provider: me, isAccessibleForFree: true, inLanguage: 'en', hasPart: WORLDS.map(w => ({ '@type': 'LearningResource', name: w.name, url: URL_ + at(w) })) }, { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, SITE_LD],
  body: `${PARTS.map((p, i) => `<section><h2>Part ${p.id}: ${esc(p.name.toLowerCase().replace(/\bai\b/, 'AI'))}</h2><ul class="links">${WORLDS.filter(w => w.part === i).map(w => `<li><a href="/${at(w)}">${w.id}. ${esc(w.name)}</a><span>${esc(w.intro)} ${w.topics.length} lessons.</span></li>`).join('')}</ul></section>`).join('\n')}
<section><h2>Projects to build along the way</h2><p>${esc(QUESTS[0].note)}</p><ol>${QUESTS[0].items.map(([, n, s]) => `<li>${esc(n)}<br><small>${esc(s)}</small></li>`).join('')}</ol></section>
<section><h2>Questions</h2>${FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>` });

out['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${URL_}sitemap.xml\n`;
const head = `# Gradient Ascent\n\n> ${ABOUT} Made by Tim Borovkov (https://timb.dev). Open source under MIT: ${REPO}\n\n`;
out['llms.txt'] = `${head}Each link below is a plain HTML page with the full text of its lessons. The 3D version is linked from its top.\n\n- [All subjects in study order](${URL_}learn/)\n- [Every lesson in one text file](${URL_}llms-full.txt)\n- [The game](${URL_})\n${PARTS.map((p, i) => `\n## Part ${p.id}: ${p.name}\n\n${WORLDS.filter(w => w.part === i).map(w => `- [${w.name}](${URL_ + at(w)}): ${w.intro} Covers ${w.topics.map(t => t.name).join('; ')}.`).join('\n')}\n`).join('')}`;
out['llms-full.txt'] = head + WORLDS.map(w => `## ${w.id}. ${w.name}\n\n${w.intro} Where AI uses this: ${w.use}\n\nPage: ${URL_ + at(w)}\n\n${w.topics.map(t => `### ${cap(t.name)}\n\nFormula: ${t.f}\nIn plain English: ${t.read}\n\n${t.text}\n\nWorked example: ${t.ex}\n\nQ: ${t.q}\nA: ${t.o[0]} — ${t.why}\n`).join('\n')}`).join('\n');

/* a page keeps its date until its text changes */
const old = fs.existsSync(path.join(SITE, 'sitemap.xml')) ? Object.fromEntries([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)/g)].map(m => [m[1], m[2]])) : {}, today = new Date().toISOString().slice(0, 10), same = f => fs.existsSync(path.join(SITE, f)) && read(f) === out[f];
const urls = Object.keys(out).filter(f => f.endsWith('.html')), loc = f => URL_ + f.replace('index.html', ''), date = f => same(f) && old[loc(f)] || today;
out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${URL_}</loc><lastmod>${urls.map(date).sort().at(-1)}</lastmod></url>\n${urls.map(f => `<url><loc>${loc(f)}</loc><lastmod>${date(f)}</lastmod></url>`).join('\n')}\n</urlset>\n`;

const stale = Object.keys(out).filter(f => !same(f));
if (CHECK) { if (stale.length) { console.error('Out of date, run npm run build:\n' + stale.join('\n')); process.exit(1) } console.log(`${Object.keys(out).length} generated files are up to date`); }
else { for (const f of stale) { fs.mkdirSync(path.dirname(path.join(SITE, f)), { recursive: true }); fs.writeFileSync(path.join(SITE, f), out[f]); } console.log(`wrote ${stale.length} of ${Object.keys(out).length} files`); }
