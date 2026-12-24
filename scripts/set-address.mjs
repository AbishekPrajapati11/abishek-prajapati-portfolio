// Puts the site's full address where search engines and share previews need it.
// Run it again if the domain changes:  node scripts/set-address.mjs https://example.com
import { readFileSync, writeFileSync } from 'node:fs';

const site = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(site)) {
  console.error('Give the full address, like: node scripts/set-address.mjs https://example.com');
  process.exit(1);
}

const PAGES = {
  'index.html': {
    path: '/',
    image: 'share-home.jpg',
    alt: 'Abishek Prajapati, graphic and motion designer, beside his chiya poster'
  },
  'tools/index.html': {
    path: '/tools/',
    image: 'share-tools.jpg',
    alt: 'Nepali typing and Preeti to Unicode converter'
  },
  'tools/nepali-typing/index.html': {
    path: '/tools/nepali-typing/',
    image: 'share-tools.jpg',
    alt: 'Nepali typing and Preeti to Unicode converter'
  },
  'tools/color-picker/index.html': {
    path: '/tools/color-picker/',
    image: 'share-colors.jpg',
    alt: 'Color palette taken from a photo of a glass of tea'
  },
  'tools/palette-maker/index.html': {
    path: '/tools/palette-maker/',
    image: 'share-palette.jpg',
    alt: 'Color palettes for a tea shop, a jewelry brand and an app'
  },
  'privacy/index.html': {
    path: '/privacy/',
    image: 'share-home.jpg',
    alt: 'Abishek Prajapati, graphic and motion designer'
  },
  'terms/index.html': {
    path: '/terms/',
    image: 'share-home.jpg',
    alt: 'Abishek Prajapati, graphic and motion designer'
  }
};

for (const [file, { path, image, alt }] of Object.entries(PAGES)) {
  const tags = [
    `<link rel="canonical" href="${site}${path}" />`,
    `<meta property="og:url" content="${site}${path}" />`,
    `<meta property="og:image" content="${site}/assets/${image}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${alt}" />`,
  ].map((t) => `  ${t}`).join('\n');
  const html = readFileSync(file, 'utf8');
  const old = html.match(/rel="canonical" href="(https:\/\/[^/"]+)/)?.[1];
  const next = (old ? html.replaceAll(old, site) : html).replace(/(<!-- address:start[^>]*-->)[\s\S]*?(<!-- address:end -->)/, `$1\n${tags}\n  $2`);
  if (!next.includes(`href="${site}${path}"`)) throw new Error(`No address block in ${file}`);
  writeFileSync(file, next);
}

const urls = Object.values(PAGES).map(({ path }) => `  <url><loc>${site}${path}</loc></url>`).join('\n');
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`Address set to ${site} in ${Object.keys(PAGES).length} pages, sitemap.xml and robots.txt`);
