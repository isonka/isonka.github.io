import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { routes, shellPaths, prerenderPaths, canonicalOverrides, shellMeta, BASE_URL } from '../site/routes.ts';
import { trainerProfiles } from '../src/data/trainers.ts';
import { PHOTO_FOCUS } from '../src/data/photoFocus.ts';
import { NAMED_TRAINER_SLUGS } from '../src/data/trainerRoles.ts';
import { RELATED_LINKS_BY_TRAINER } from '../src/data/trainerLinks.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');

if (!fs.existsSync(distDir)) {
  console.error('✗ dist/ not found — run vite build first.');
  process.exit(1);
}

const duplicates = shellPaths.filter((p, i) => shellPaths.indexOf(p) !== i);
if (duplicates.length) {
  console.error(`✗ Duplicate route paths in site/routes.ts: ${[...new Set(duplicates)].join(', ')}`);
  process.exit(1);
}

const malformed = shellPaths.filter((p) => !p.startsWith('/') || !p.endsWith('/'));
if (malformed.length) {
  console.error(`✗ Route paths must start and end with "/": ${malformed.join(', ')}`);
  process.exit(1);
}

// GitHub Pages can only redirect these with a 200 page and a meta refresh; Firebase Hosting sends a real 301.
// Every redirect-only route must have one there, so the two hosts agree.
const firebaseRedirects = JSON.parse(fs.readFileSync(path.join(projectRoot, 'firebase.json'), 'utf8')).hosting.redirects ?? [];
const missingRedirects = Object.entries(canonicalOverrides).filter(
  ([from, to]) =>
    !firebaseRedirects.some(
      (r) => r.source === from && r.type === 301 && `${BASE_URL}${r.destination}` === to,
    ),
);
if (missingRedirects.length) {
  console.error(
    `✗ firebase.json needs a 301 redirect for: ${missingRedirects.map(([from, to]) => `${from} → ${to}`).join(', ')}`,
  );
  process.exit(1);
}

// Moved pages (trainers' full-name addresses, Dutch blog slugs) are 301s to an address the database must also have:
// every redirect lands on a page of this build, and none hides one (Hosting applies redirects before files).
const livePaths = shellPaths.filter((p) => !(p in canonicalOverrides));
const redirectMatches = (r, p) => (r.regex ? new RegExp(r.regex).test(p) : r.source === p);
const deadEnds = firebaseRedirects.filter((r) => !shellPaths.includes(r.destination));
const hidden = firebaseRedirects.flatMap((r) => livePaths.filter((p) => redirectMatches(r, p)).map((p) => `${p} (${r.regex ?? r.source})`));
if (deadEnds.length || hidden.length) {
  if (deadEnds.length) {
    console.error(`✗ firebase.json redirects to pages this build doesn't have: ${deadEnds.map((r) => r.destination).join(', ')}`);
  }
  if (hidden.length) console.error(`✗ firebase.json redirects pages this build has: ${hidden.join(', ')}`);
  console.error('  (A new trainer or Dutch blog slug in the database and these redirects must change together.)');
  process.exit(1);
}

// Roles, photo crops and related links are keyed by trainer slug: a slug the database doesn't have would silently
// fall back (a senior shown as junior, a page without its links)
const trainerSlugs = new Set(trainerProfiles.map((t) => t.slug));
const unknownTrainers = [
  ...NAMED_TRAINER_SLUGS.map((slug) => `${slug} (src/data/trainerRoles.ts)`),
  ...Object.keys(PHOTO_FOCUS).map((slug) => `${slug} (src/data/photoFocus.ts)`),
  ...Object.keys(RELATED_LINKS_BY_TRAINER).map((slug) => `${slug} (src/data/trainerLinks.ts)`),
].filter((entry) => !trainerSlugs.has(entry.split(' ')[0]));
if (unknownTrainers.length) {
  console.error(`✗ Trainer slugs the database doesn't have: ${unknownTrainers.join(', ')}`);
  process.exit(1);
}

const manifest = {
  generatedAt: new Date().toISOString(),
  baseUrl: BASE_URL,
  shellPaths,
  prerenderPaths,
  canonicalOverrides,
  shellMeta,
};

fs.writeFileSync(path.join(projectRoot, '.routes-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

const escapeXml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const sitemapRoutes = routes.filter((route) => route.sitemap);

const urlBlocks = sitemapRoutes.map((route) => {
  const { lastmod, changefreq, priority, image } = route.sitemap;
  const lines = [
    '  <url>',
    `    <loc>${BASE_URL}${route.path}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
  ];

  if (image) {
    lines.push(
      '    <image:image>',
      `      <image:loc>${escapeXml(image.loc)}</image:loc>`,
      `      <image:title>${escapeXml(image.title)}</image:title>`,
      '    </image:image>',
    );
  }

  lines.push('  </url>');
  return lines.join('\n');
});

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...urlBlocks,
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);

console.log(
  `✓ .routes-manifest.json — ${shellPaths.length} routes, ${prerenderPaths.length} prerendered\n` +
    `✓ sitemap.xml — ${sitemapRoutes.length} URLs (${shellPaths.length - sitemapRoutes.length} excluded)`,
);
