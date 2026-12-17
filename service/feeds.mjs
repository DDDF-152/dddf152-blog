import catalog from './catalog.mjs';
import {livePosts, author as defaultAuthor} from './writer.mjs';

const escXml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
}[c]));
const cdata = html => '<![CDATA[' + String(html ?? '').replaceAll(']]>', ']]]]><![CDATA[>') + ']]>';
const toRfc2822 = iso => {
  const ts = Date.parse(iso);
  return Number.isFinite(ts) ? new Date(ts).toUTCString() : new Date().toUTCString();
};
const toIsoDate = iso => {
  const ts = Date.parse(iso);
  return Number.isFinite(ts) ? new Date(ts).toISOString().slice(0, 10) : '';
};

async function readSiteMeta(db) {
  let title = 'DF_ARCHIVE · ' + defaultAuthor;
  let intro = '个人文学、阅读与思考档案馆';
  try {
    const row = await db.prepare('SELECT config FROM site_profile WHERE id=1').first();
    if (row?.config) {
      const cfg = JSON.parse(row.config);
      if (cfg.title) title = cfg.title + ' · ' + defaultAuthor;
      if (cfg.intro) intro = cfg.intro;
    }
  } catch { /* fallback to defaults if table absent */ }
  return {title, intro};
}

async function allPublicPosts(db, withBody = false) {
  const seen = new Set();
  const list = [];
  if (db) {
    try {
      const live = await livePosts(db, null, withBody);
      for (const p of live) {
        if (p.link) continue;
        seen.add(p.id);
        list.push({
          id: p.id,
          title: p.title || '无题',
          kind: p.kind || 'article',
          summary: p.summary || '',
          body: withBody ? (p.body || '') : '',
          published: p.published || new Date().toISOString(),
          tags: Array.isArray(p.tags) ? p.tags : [],
          author: p.author || defaultAuthor,
        });
      }
    } catch { /* ignore if online_posts not initialized yet */ }

    try {
      const cols = 'a.id,a.title,a.kind,a.summary,a.published,a.tags,u.nickname AS author' + (withBody ? ',a.body' : '');
      const rows = (await db.prepare(
        'SELECT ' + cols + ' FROM articles a LEFT JOIN users u ON u.id=a.author_id WHERE a.revision=? ORDER BY a.published DESC,a.id DESC'
      ).bind(catalog.revision).all()).results || [];
      for (const r of rows) {
        if (seen.has(r.id)) continue;
        seen.add(r.id);
        let tags = [];
        try { tags = JSON.parse(r.tags || '[]'); } catch { tags = []; }
        list.push({
          id: r.id,
          title: r.title || '无题',
          kind: r.kind || 'article',
          summary: r.summary || '',
          body: withBody ? (r.body || '') : '',
          published: r.published || new Date().toISOString(),
          tags,
          author: r.author || defaultAuthor,
        });
      }
    } catch { /* ignore if articles table empty */ }
  }
  list.sort((a, b) => (Date.parse(b.published) || 0) - (Date.parse(a.published) || 0) || b.id - a.id);
  return list;
}

export async function rssFeed(request, env, url) {
  const origin = url.origin;
  const [meta, posts] = await Promise.all([
    env.DB ? readSiteMeta(env.DB) : Promise.resolve({title: 'DF_ARCHIVE · ' + defaultAuthor, intro: '个人文学、阅读与思考档案馆'}),
    allPublicPosts(env.DB, true),
  ]);
  const latest = posts[0]?.published || new Date().toISOString();
  const items = posts.slice(0, 50).map(p => {
    const link = `${origin}/article/${p.id}/`;
    const cats = p.tags.map(t => `<category>${escXml(t)}</category>`).join('');
    const plain = p.summary || p.body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
    return `<item>` +
      `<title>${escXml(p.title)}</title>` +
      `<link>${escXml(link)}</link>` +
      `<guid isPermaLink="true">${escXml(link)}</guid>` +
      `<pubDate>${toRfc2822(p.published)}</pubDate>` +
      `<author>${escXml(p.author)}</author>` +
      cats +
      `<description>${escXml(plain)}</description>` +
      (p.body ? `<content:encoded>${cdata(p.body)}</content:encoded>` : '') +
      `</item>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">\n` +
    `<channel>\n` +
    `<title>${escXml(meta.title)}</title>\n` +
    `<link>${escXml(origin + '/')}</link>\n` +
    `<description>${escXml(meta.intro)}</description>\n` +
    `<language>zh-CN</language>\n` +
    `<lastBuildDate>${toRfc2822(latest)}</lastBuildDate>\n` +
    `<atom:link href="${escXml(origin + '/rss.xml')}" rel="self" type="application/rss+xml"/>\n` +
    `<image><url>${escXml(origin + '/static/icon-512.png')}</url><title>${escXml(meta.title)}</title><link>${escXml(origin + '/')}</link></image>\n` +
    items + `\n</channel>\n</rss>\n`;

  return new Response(request.method === 'HEAD' ? null : xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function sitemapXml(request, env, url) {
  const origin = url.origin;
  const posts = await allPublicPosts(env.DB, false);
  const staticPaths = [
    {path: '/', priority: '1.0', freq: 'daily'},
    {path: '/read/moment/', priority: '0.8', freq: 'daily'},
    {path: '/read/daily/', priority: '0.8', freq: 'daily'},
    {path: '/explore/photowall/', priority: '0.7', freq: 'weekly'},
    {path: '/explore/projects/', priority: '0.7', freq: 'monthly'},
    {path: '/explore/friends/', priority: '0.6', freq: 'monthly'},
    {path: '/lab/', priority: '0.7', freq: 'weekly'},
    {path: '/messages/', priority: '0.6', freq: 'weekly'},
  ];
  const latestDay = posts[0] ? toIsoDate(posts[0].published) : new Date().toISOString().slice(0, 10);
  const entries = staticPaths.map(s =>
    `<url><loc>${escXml(origin + s.path)}</loc>` +
    (latestDay ? `<lastmod>${latestDay}</lastmod>` : '') +
    `<changefreq>${s.freq}</changefreq><priority>${s.priority}</priority></url>`
  );
  for (const p of posts) {
    const day = toIsoDate(p.published);
    entries.push(
      `<url><loc>${escXml(`${origin}/article/${p.id}/`)}</loc>` +
      (day ? `<lastmod>${day}</lastmod>` : '') +
      `<changefreq>monthly</changefreq><priority>0.9</priority></url>`
    );
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.join('\n') + `\n</urlset>\n`;

  return new Response(request.method === 'HEAD' ? null : xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
