/* Schreibt für jedes Projekt eine eigene Seite (/georgia/index.html …) mit eigenem Titel, Text und Vorschaubild,
   dazu sitemap.xml und robots.txt. Vorlage ist index.html, Inhalte kommen aus assets/js/projects.js.
   Aufruf im Projektordner: node tools/pages.mjs */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const SITE = 'https://oussamaelhamli.com', NAME = 'Oussama El Hamli', HOME = NAME + ' — Art Director & Designer, Berlin';
const { PROJECTS, pageTitle } = vm.runInNewContext(readFileSync('assets/js/projects.js', 'utf8') + '\n;({ PROJECTS, pageTitle })');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const name = p => p.title.replace('\n', ' ');
const today = new Date().toISOString().slice(0, 10);

const person = {
  '@type': 'Person', '@id': SITE + '/#person', name: NAME, url: SITE + '/',
  jobTitle: ['Art Director', 'Communication Designer'],
  worksFor: { '@type': 'Organization', name: 'DANGEROUS Werbeagentur' },
  address: { '@type': 'PostalAddress', addressLocality: 'Berlin', addressCountry: 'DE' },
  knowsAbout: ['Art Direction', 'Communication Design', 'Poster Design', 'Brand Identity', 'Motion Design', 'Social Content'],
  award: ['BIAH International Poster Competition 2026 — Selected & Exhibited', 'Anfachen Award 2025', 'DSW Competition 2022'],
  sameAs: ['https://www.linkedin.com/in/oussama-el-hamli-309922203/', 'https://www.behance.net/oussamaelhamli']
};
const website = { '@type': 'WebSite', '@id': SITE + '/#website', name: NAME, url: SITE + '/', inLanguage: 'en', publisher: { '@id': SITE + '/#person' } };
const contact = '<p>Contact: <a href="mailto:elhamli@outlook.de">elhamli@outlook.de</a></p>';
const list = '<ul>' + PROJECTS.map(p => '<li><a href="/' + p.slug + '/">' + esc(name(p) + ' — ' + p.sub) + '</a></li>').join('') + '</ul>';

const pages = [
  { path: '/', title: HOME, og: 'assets/og/home.jpg', desc: 'Art director and communication designer in Berlin. Posters, brand identity, motion and social content for venues, culture and brands.',
    graph: [website, { '@type': 'ProfilePage', '@id': SITE + '/#page', url: SITE + '/', name: HOME, mainEntity: { '@id': SITE + '/#person' } }, person],
    text: '<p>' + NAME + ' is an art director and communication designer in Berlin: posters, brand identity, motion and social content.</p>' + list + contact },
  ...PROJECTS.map(p => ({ path: '/' + p.slug + '/', title: pageTitle(p), desc: p.desc, og: 'assets/og/' + p.slug + '.jpg', media: p.media,
    graph: [website, { '@type': 'CreativeWork', name: name(p), headline: name(p) + ': ' + p.sub, description: p.desc, url: SITE + '/' + p.slug + '/',
      image: SITE + '/assets/og/' + p.slug + '.jpg', creator: { '@id': SITE + '/#person' }, isPartOf: { '@id': SITE + '/#website' } }, person],
    text: '<h2>' + esc(name(p)) + '</h2><p>' + esc(p.body || p.desc) + '</p>' + list + contact })),
  { path: '/info/', title: 'Info — ' + NAME, og: 'assets/og/home.jpg', desc: 'Oussama El Hamli, communication designer and art director in Berlin: experience, awards, availability and contact.',
    graph: [website, person], text: '<p>Communication designer and art director in Berlin.</p>' + list + contact },
  { path: '/imprint/', title: 'Imprint & Privacy Policy — ' + NAME, og: 'assets/og/home.jpg', desc: 'Imprint and privacy policy.', noindex: true, graph: [website], text: contact }
];

const between = (html, tag, inner) => html.replace(new RegExp('<!-- ' + tag + ' -->[\\s\\S]*?<!-- /' + tag + ' -->'), () => '<!-- ' + tag + ' -->\n' + inner + '\n<!-- /' + tag + ' -->');
const tpl = readFileSync('index.html', 'utf8');
for (const p of pages) {
  if (!existsSync(p.og)) console.warn('Vorschaubild fehlt: ' + p.og);
  const url = SITE + p.path;
  const seo = ['<title>' + esc(p.title) + '</title>', '<meta name="description" content="' + esc(p.desc) + '">',
    p.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">',
    '<link rel="canonical" href="' + url + '">', '<meta property="og:type" content="website">', '<meta property="og:site_name" content="' + NAME + '">',
    '<meta property="og:url" content="' + url + '">', '<meta property="og:title" content="' + esc(p.title) + '">', '<meta property="og:description" content="' + esc(p.desc) + '">',
    '<meta property="og:image" content="' + SITE + '/' + p.og + '">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': p.graph }).replace(/</g, '\\u003c') + '</script>'].join('\n');
  const html = between(between(tpl, 'seo', seo), 'text', '<noscript><div class="nojs">' + p.text + '</div></noscript>');
  if (p.path !== '/') mkdirSync('.' + p.path, { recursive: true });
  writeFileSync('.' + p.path + 'index.html', html);
}
const imgs = p => (p.media || []).filter(m => m.type === 'img' && m.src).map(m => '<image:image><image:loc>' + SITE + '/' + m.src + '</image:loc></image:image>').join('');
writeFileSync('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
  + pages.filter(p => !p.noindex).map(p => '<url><loc>' + SITE + p.path + '</loc><lastmod>' + today + '</lastmod>' + imgs(p) + '</url>').join('\n') + '\n</urlset>\n');
writeFileSync('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + '/sitemap.xml\n');
console.log(pages.length + ' Seiten geschrieben: ' + pages.map(p => p.path).join(' '));
