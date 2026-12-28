// Build-time prerender: writes dist/<route>/index.html with full static
// content inside #root so crawlers/no-JS visitors see the real page.
// React replaces #root content on mount (createRoot), so no duplication.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from '../dist-server/entry-server.js';

const dist = 'dist';
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]));
const origin = urls[0].origin;

const DATA_FILES = ["src/data/blogPosts.ts"];
const TITLE_MODE = "suffix:\u2014 Bingo Card Generator";
const staticMeta = {
  "/blog": [
    "Blog — Bingo Card Generator",
    "Practical tips for classrooms, baby showers, holiday parties, office socials, and printing crisp bingo cards at home."
  ],
  "/about": [
    "About — Bingo Card Generator",
    "Bingo Card Generator is a free, lightweight tool designed to help teachers, parents, event planners, and team hosts create clean printable bingo cards in under a minute."
  ],
  "/privacy": [
    "Privacy Policy — Bingo Card Generator",
    "Bingo Card Generator runs entirely in your web browser. Custom word lists and generated bingo cards are processed locally and never uploaded to our servers."
  ],
  "/contact": [
    "Contact — Bingo Card Generator",
    "Have a suggestion for a new sample theme or spotted a print formatting quirk? Contact Bingo Card Generator directly by email."
  ]
};

// Article meta from data file(s): slug/title (+seoTitle|metaTitle) and
// metaDescription (or excerpt) triples, in file order.
function lit(src, field, from) {
  const re = new RegExp(field + ":\\s*('(?:[^'\\\\]|\\\\.)*'|\"(?:[^\"\\\\]|\\\\.)*\")");
  const m = re.exec(src.slice(from, from + 1200));
  if (!m) return null;
  return m[1].slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');
}
const articles = {};
for (const file of DATA_FILES) {
  const dataSrc = readFileSync(file, 'utf8');
  for (const m of dataSrc.matchAll(/slug:\s*'([^']+)',\s*\n\s*title:\s*/g)) {
    const at = m.index;
    const title = lit(dataSrc, 'title', at);
    const seoTitle = lit(dataSrc, 'seoTitle', at) || lit(dataSrc, 'metaTitle', at);
    const description = lit(dataSrc, 'metaDescription', at) || lit(dataSrc, 'excerpt', at);
    if (!title || !description) throw new Error(`article meta missing for ${m[1]} in ${file}`);
    const fullTitle = TITLE_MODE === 'seoTitle' || TITLE_MODE === 'metaTitle'
      ? (seoTitle || title)
      : `${title} ${TITLE_MODE.slice('suffix:'.length)}`;
    articles[m[1]] = { title: fullTitle, description };
  }
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let count = 0;
for (const u of urls) {
  const path = u.pathname === '/' ? '/' : u.pathname.replace(/\/$/, '');
  let html = template;
  const slug = path.startsWith('/blog/') ? path.slice(6) : null;
  const meta = slug && articles[slug]
    ? [articles[slug].title, articles[slug].description]
    : staticMeta[path];
  if (slug && !articles[slug]) throw new Error(`no article meta for sitemap slug ${slug}`);
  if (meta) {
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta[0])}</title>`);
    html = html.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(meta[1])}$2`);
    html = html.replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${esc(meta[0])}$2`);
    html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(meta[1])}$2`);
    html = html.replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, `$1${esc(meta[0])}$2`);
    html = html.replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${esc(meta[1])}$2`);
  }
  const canonical = origin + (path === '/' ? '/' : path);
  if (/<link rel="canonical"/.test(html)) html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${canonical}$2`);
  else html = html.replace('</head>', `<link rel="canonical" href="${canonical}" /></head>`);
  if (/<meta\s+property="og:url"/.test(html)) html = html.replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${canonical}$2`);
  else html = html.replace('</head>', `<meta property="og:url" content="${canonical}" /></head>`);
  const appHtml = render(path);
  if (!/<div id="root"><\/div>/.test(html)) throw new Error('root div not found in template');
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  const outFile = path === '/' ? join(dist, 'index.html') : join(dist, path.slice(1), 'index.html');
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
  count++;
  console.log('prerendered', path, appHtml.length, 'chars');
}
console.log(`prerender done: ${count} routes`);
