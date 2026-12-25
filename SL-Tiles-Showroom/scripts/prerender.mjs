/**
 * Runs after "vite build". Writes real HTML for every public page, plus sitemap.xml and llms.txt,
 * so search engines and AI crawlers that do not run JavaScript can read the site.
 * React replaces the content of #root as soon as it starts.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadEnv } from 'vite';
import {
  SITE_URL, SITE_NAME, STORE, STORE_ADDRESS, PAGES, FAQS,
  absoluteUrl, fullTitle, realPhone, storeSchema, faqSchema, breadcrumbSchema, listSchema,
  categoryMeta, subCategoryMeta, slugOf,
} from '../src/config/seo.js';

const DIST = path.resolve(process.argv[2] || 'dist');
const API = loadEnv('production', process.cwd(), 'VITE_').VITE_API_URL || 'http://localhost:5000/api';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const get = async (route) => {
  let lastError;
  // The free Render backend can take about a minute to wake up.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${API}${route}`, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error(`${route}: ${lastError.message}`);
};

const getAll = async (route) => {
  const items = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const res = await get(`${route}?limit=100&page=${page}`);
    items.push(...res.data);
    pages = res.pagination.totalPages;
  }
  return items;
};

const loadData = async () => {
  try {
    const settings = await get('/settings');
    const [categories, subs, tiles, catalogues] = await Promise.all(
      ['/categories', '/subcategories', '/tiles', '/catalogues'].map(getAll),
    );
    return {
      settings,
      catalogues,
      categories: categories
        .filter((c) => c.status === 'active')
        .map((c) => ({
          ...c,
          subs: subs
            .filter((s) => s.categoryId === c.id)
            .map((s) => ({ ...s, tiles: tiles.filter((t) => t.subCategoryId === s.id) })),
        })),
    };
  } catch (error) {
    // Keep deploys working when the backend is down; product pages still render in the browser.
    console.warn(`\n[prerender] WARNING: ${API} not reachable (${error.message}). Product pages were not prerendered.\n`);
    return { settings: null, categories: [], catalogues: [] };
  }
};

const link = (href, text) => `<a href="${esc(href)}" style="color:#8c7028">${esc(text)}</a>`;
const figure = (item, alt) =>
  `<li style="width:220px"><img src="${esc(item.image)}" alt="${esc(alt)}" width="220" height="330" loading="lazy" style="object-fit:cover;border-radius:12px"><br>${esc(item.name)}</li>`;
const gallery = (items, category) =>
  `<ul style="display:flex;flex-wrap:wrap;gap:20px;list-style:none;padding:0">${items.map((t) => figure(t, `${t.name} ${category.name}`)).join('')}</ul>`;

const nav = `<nav style="padding:24px;display:flex;flex-wrap:wrap;gap:20px">${[
  ['/', SITE_NAME], ['/collections', 'Collections'], ['/catalogues', 'Catalogues'], ['/contact', 'Contact'],
].map(([href, text]) => link(href, text)).join('')}</nav>`;

const contact = (settings) => {
  const phone = realPhone(settings);
  return `<address style="font-style:normal"><p>${esc(SITE_NAME)}, ${esc(STORE_ADDRESS)}</p><p>Open ${esc(STORE.hours)}</p>${
    phone ? `<p>Phone and WhatsApp: ${link(`tel:${phone}`, phone)}</p>` : ''
  }<p>Email: ${esc(settings?.emailAddress || STORE.email)}</p><p>${link(STORE.map, 'Get directions')}</p></address>`;
};

// The app's CSS reset removes heading sizes, so the static version sets its own.
const STATIC_CSS =
  '<style>[data-static] h1{font-size:28px;margin:12px 0}[data-static] h2{font-size:22px;margin:32px 0 12px}[data-static] h3{font-size:17px;margin:16px 0 4px}</style>';

const shell = (inner) =>
  `${STATIC_CSS}<div data-static style="background:#f8f8f8;min-height:100vh;font-family:Georgia,serif;line-height:1.6;color:#111">${nav}<main style="max-width:1100px;margin:0 auto;padding:24px">${inner}</main></div>`;

const { settings, categories, catalogues } = await loadData();
const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty #root, run vite build first');

// Plain app shell for addresses without a prerendered page (admin, newly added categories)
await fs.writeFile(path.join(DIST, 'app.html'), template);

const urls = [];
const writePage = async (meta, body, schemas = []) => {
  const url = `${SITE_URL}${meta.path}`;
  const title = fullTitle(meta.title);
  const image = absoluteUrl(meta.image);
  const head = [
    `<title data-prerender>${esc(title)}</title>`,
    ...[
      ['name', 'description', meta.description],
      ['name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1'],
      ['property', 'og:type', 'website'],
      ['property', 'og:url', url],
      ['property', 'og:title', title],
      ['property', 'og:description', meta.description],
      ['property', 'og:image', image],
      ['property', 'og:site_name', SITE_NAME],
      ['property', 'og:locale', 'en_IN'],
      ['name', 'twitter:card', 'summary_large_image'],
    ].map(([attr, key, value]) => `<meta data-prerender ${attr}="${key}" content="${esc(value)}" />`),
    `<link data-prerender rel="canonical" href="${esc(url)}" />`,
    ...[storeSchema(settings), ...schemas].map((s) => `<script data-prerender type="application/ld+json">${json(s)}</script>`),
  ].join('\n    ');

  const html = template
    .replace(/<title[\s\S]*?<\/title>/, '')
    .replace(/<meta[^>]*name="description"[^>]*>/, '')
    .replace(/<noscript>[\s\S]*?<\/noscript>/, '')
    .replace('</head>', () => `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);

  const dir = path.join(DIST, ...meta.path.split('/').filter(Boolean).map(decodeURIComponent));
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'index.html'), html);
  urls.push({ url, image });
};

const categoryList = categories
  .map((c) => `<li><h3>${link(categoryMeta(c).path, c.name)}</h3><p>${esc(categoryMeta(c).description)}</p></li>`)
  .join('');
const faqs = FAQS.map(({ q, a }) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');

await writePage(
  PAGES.home,
  `${STATIC_CSS}<div data-static style="font-family:Georgia,serif;line-height:1.6">
    <section style="min-height:100vh;box-sizing:border-box;padding:35vh 24px 24px;color:#fff;background:linear-gradient(90deg,rgba(0,0,0,.7),rgba(0,0,0,.2)),#000 url(/Hero_poster.webp) center/cover">
      <div style="max-width:1300px;margin:0 auto"><h1 style="font-size:40px;line-height:1.15;font-weight:400;max-width:640px">${esc(PAGES.home.title)}</h1><p style="max-width:480px">${esc(PAGES.home.description)}</p></div>
    </section>
    <main style="max-width:1100px;margin:0 auto;padding:24px">
      <h2>Shop by category</h2><ul>${categoryList}</ul><p>${link('/collections', 'All tile collections')} · ${link('/catalogues', 'PDF catalogues')}</p>
      <h2>Tiles and granite showroom in ${esc(STORE.city)}</h2>${faqs}
      <h2>Visit our showroom</h2>${contact(settings)}
    </main>
  </div>`,
  [faqSchema()],
);

const categoryItems = categories.map((c) => ({ name: c.name, image: c.image, path: categoryMeta(c).path }));
await writePage(
  PAGES.collections,
  shell(`<h1>${esc(PAGES.collections.title)}</h1><p>${esc(PAGES.collections.description)}</p><ul>${categoryList}</ul>`),
  [breadcrumbSchema([{ name: 'Collections', path: '/collections' }]), ...(categoryItems.length ? [listSchema(PAGES.collections, categoryItems)] : [])],
);

for (const category of categories) {
  const meta = categoryMeta(category);
  const crumbs = [{ name: 'Collections', path: '/collections' }, { name: category.name, path: meta.path }];
  const subsWithTiles = category.subs.filter((s) => s.tiles.length);
  await writePage(
    meta,
    shell(`<p>${link('/collections', 'All collections')}</p><h1>${esc(meta.title)}</h1><p>${esc(meta.description)}</p>${subsWithTiles
      .map((s) => `<h2>${link(subCategoryMeta(category, s).path, s.name)}</h2>${gallery(s.tiles, category)}`)
      .join('')}<h2>See them in person</h2>${contact(settings)}`),
    [breadcrumbSchema(crumbs), listSchema(meta, subsWithTiles.map((s) => ({ name: s.name, image: s.image, path: subCategoryMeta(category, s).path })))],
  );
  for (const sub of subsWithTiles) {
    const subMeta = subCategoryMeta(category, sub);
    await writePage(
      subMeta,
      shell(`<p>${link(meta.path, category.name)}</p><h1>${esc(subMeta.title)}</h1><p>${esc(subMeta.description)}</p>${gallery(sub.tiles, category)}<h2>See them in person</h2>${contact(settings)}`),
      [breadcrumbSchema([...crumbs, { name: sub.name, path: subMeta.path }]), listSchema(subMeta, sub.tiles)],
    );
  }
}

await writePage(
  PAGES.catalogues,
  shell(`<h1>${esc(PAGES.catalogues.title)}</h1><p>${esc(PAGES.catalogues.description)}</p><ul>${catalogues
    .map((c) => `<li>${link(c.fileUrl, `${c.title} (PDF)`)}</li>`)
    .join('')}</ul>`),
  [breadcrumbSchema([{ name: 'Catalogues', path: '/catalogues' }])],
);
await writePage(
  PAGES.contact,
  shell(`<h1>${esc(PAGES.contact.title)}</h1><p>${esc(PAGES.contact.description)}</p>${contact(settings)}`),
  [breadcrumbSchema([{ name: 'Contact', path: '/contact' }])],
);

const today = new Date().toISOString().slice(0, 10);
await fs.writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
    .map(({ url, image }) => `  <url><loc>${esc(url)}</loc><lastmod>${today}</lastmod><image:image><image:loc>${esc(image)}</image:loc></image:image></url>`)
    .join('\n')}
</urlset>
`,
);

const phone = realPhone(settings);
await fs.writeFile(
  path.join(DIST, 'llms.txt'),
  `# ${SITE_NAME}

> Tiles and granite showroom in ${STORE.city}, ${STORE.region}, India.

- Address: ${STORE_ADDRESS}
- Opening hours: ${STORE.hours}
${phone ? `- Phone and WhatsApp: ${phone}\n` : ''}- Email: ${settings?.emailAddress || STORE.email}
- Instagram: ${STORE.instagram}

## Collections

${categories
    .map((c) => `- [${c.name}](${SITE_URL}${categoryMeta(c).path}): ${categoryMeta(c).description}\n${c.subs
      .filter((s) => s.tiles.length)
      .map((s) => `  - ${s.name}: ${s.tiles.map((t) => t.name).join(', ')}`)
      .join('\n')}`)
    .join('\n')}

## Pages

- [All collections](${SITE_URL}/collections)
- [PDF catalogues](${SITE_URL}/catalogues)
- [Contact and directions](${SITE_URL}/contact)

## Common questions

${FAQS.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}
`,
);

console.log(`[prerender] ${urls.length} pages, sitemap.xml and llms.txt written`);
