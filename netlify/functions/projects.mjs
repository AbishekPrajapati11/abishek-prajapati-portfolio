// Reads Abishek's public Behance feed and returns it as JSON.
// Behance blocks browsers from reading the feed directly, so this runs on Netlify.
// Behance lists the 12 newest projects in the feed.
const FEED = 'https://www.behance.net/feeds/user?username=prajapatiabishek';

const field = (item, tag) => {
  const m = item.match(new RegExp(`<${tag}>\\s*(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?\\s*</${tag}>`));
  return m ? m[1].trim() : '';
};

const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export function parseFeed(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const url = field(item, 'link');
    const image = (field(item, 'description').match(/<img src=['"]([^'"]+)['"]/) || [])[1] || '';
    return {
      id: (url.match(/^https:\/\/www\.behance\.net\/gallery\/(\d+)/) || [])[1],
      title: decode(field(item, 'title')),
      url,
      image: image.replace('/projects/404/', '/projects/808_webp/'),
    };
  }).filter((p) => p.id && p.title && /^https:\/\/[\w-]+\.behance\.net\//.test(p.image));
}

export default async (req) => {
  if (req && req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
  try {
    const res = await fetch(FEED, {
      headers: { 'User-Agent': 'PortfolioFeedReader/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Behance answered ${res.status}`);
    const projects = parseFeed(await res.text());
    if (!projects.length) throw new Error('Behance feed had no projects');
    return Response.json({ projects }, {
      headers: {
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=300',
      },
    });
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'Could not read Behance' }, {
      status: 502,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
};

export const config = { path: '/api/projects' };
