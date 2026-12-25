import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { STORE_CONFIG } from '../src/config/store.js';
import { INITIAL_PRODUCTS } from '../src/data/products.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(FRONTEND_DIR, 'dist');
const SSR_DIR = path.join(FRONTEND_DIR, 'dist-ssr');
const PUBLIC_DIR = path.join(FRONTEND_DIR, 'public');

const STATIC_ROUTES = [
  { route: '/', priority: '1.0' },
  { route: '/shop', priority: '0.9' },
  { route: '/chains', priority: '0.9' },
  { route: '/lockets', priority: '0.9' },
  { route: '/rings', priority: '0.9' },
  { route: '/bracelets', priority: '0.9' },
  { route: '/keychains', priority: '0.9' },
  { route: '/tattoos', priority: '0.9' },
  { route: '/about', priority: '0.6' },
  { route: '/contact', priority: '0.6' },
  { route: '/privacy', priority: '0.5' },
  { route: '/terms', priority: '0.5' },
];

const PRODUCT_ROUTES = INITIAL_PRODUCTS.map((product) => ({
  route: `/product/${product.slug}`,
  priority: '0.8',
}));

const ALL_PUBLIC_ROUTES = [...STATIC_ROUTES, ...PRODUCT_ROUTES];

function buildSitemapXml(routes) {
  const urls = routes
    .map(
      ({ route, priority }) => `  <url>
    <loc>${STORE_CONFIG.siteUrl}${route}</loc>
    <lastmod>${STORE_CONFIG.lastUpdatedIso}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

async function run() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const template = await fs.readFile(templatePath, 'utf8');

  // Preserve an un-prerendered SPA shell (dist/spa.html) for dynamic client routes
  // (/cart, /wishlist, admin route, and newly created /product/:slug pages)
  const spaHtml = template.replace(
    '<!--app-head-->',
    '<title>Tap Out Accessories</title>'
  );
  await fs.writeFile(path.join(DIST_DIR, 'spa.html'), spaHtml, 'utf8');

  const serverEntryCandidates = ['entry-server.js', 'entry-server.mjs'];
  let serverEntryPath = null;
  for (const name of serverEntryCandidates) {
    const candidate = path.join(SSR_DIR, name);
    try {
      await fs.access(candidate);
      serverEntryPath = candidate;
      break;
    } catch {
      // try next
    }
  }

  if (!serverEntryPath) {
    throw new Error(`Could not locate SSR entry bundle in ${SSR_DIR}`);
  }

  const { render } = await import(pathToFileURL(serverEntryPath).href);

  let renderedCount = 0;
  for (const { route } of ALL_PUBLIC_ROUTES) {
    const { appHtml, headTags } = render(route);

    if (!headTags.includes('<title')) {
      throw new Error(`Missing <title> tag when prerendering ${route}`);
    }

    // Ensure lowercase hreflang attribute in final static HTML
    const normalizedHead = headTags.replace(/hrefLang=/g, 'hreflang=');

    const html = template
      .replace('<!--app-head-->', normalizedHead)
      .replace('<!--app-html-->', appHtml);

    const outPath =
      route === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, route.replace(/^\/+/, ''), 'index.html');

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, html, 'utf8');
    renderedCount += 1;
  }

  const sitemapXml = buildSitemapXml(ALL_PUBLIC_ROUTES);
  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // Remove temporary SSR bundle after prerendering
  await fs.rm(SSR_DIR, { recursive: true, force: true });

  console.log(
    `[prerender] Successfully prerendered ${renderedCount} public routes and updated sitemap.xml.`
  );
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
