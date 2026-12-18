import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'https://futurestack.tech';
const root = new URL('../out/', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const sitemap = await read('sitemap.xml');
const robots = await read('robots.txt');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert(urls.length > 0, 'The sitemap contains public pages');
assert.equal(new Set(urls).size, urls.length, 'Sitemap URLs are unique');
assert(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
assert(robots.includes(`Sitemap: ${origin}/careers-sitemap.xml`));
assert(!/<lastmod>/.test(sitemap), 'Modification dates require a real content timestamp');

const titles = new Set();
for (const url of urls) {
  assert(url.startsWith(`${origin}/`) && url.endsWith('/'), `Production URL: ${url}`);
  const path = new URL(url).pathname;
  const html = await read(`${path.slice(1)}index.html`);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert(title && !titles.has(title), `Unique page title: ${path}`);
  titles.add(title);
  assert(html.includes(`rel="canonical" href="${url}"`), `Canonical: ${path}`);
  assert(!/<meta name="robots" content="[^"]*noindex/.test(html), `Indexable: ${path}`);
  assert(/<meta name="description" content="[^"]+"/.test(html), `Description: ${path}`);
  assert(html.includes(`property="og:url" content="${url}"`), `Social URL: ${path}`);
  assert(/<meta property="og:image" content="https:\/\/futurestack.tech\/images\/futurestack-social.png"/.test(html), `Social image: ${path}`);
  assert(html.includes('name="twitter:card" content="summary_large_image"'), `Twitter card: ${path}`);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]));
  assert(schemas.some(schema => schema['@graph']?.some(node => node['@type'] === 'Organization')), `Organization: ${path}`);
  if (/^\/(products|solutions)\/[^/]+\/$/.test(path)) {
    assert(schemas.some(schema => schema['@type'] === 'BreadcrumbList'), `Breadcrumbs: ${path}`);
  }
}

for (const path of ['privacy/', 'terms/', 'careers/apply/', 'careers/position/', 'company/']) {
  const html = await read(`${path}index.html`);
  assert(/<meta name="robots" content="[^"]*noindex/.test(html), `Excluded page: ${path}`);
  assert(!urls.includes(`${origin}/${path}`), `Excluded from sitemap: ${path}`);
}

// Every exported public page must either appear in the sitemap or explicitly opt out.
async function checkDirectory(directory, path = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && !entry.name.startsWith('_')) {
      await checkDirectory(join(directory, entry.name), `${path}${entry.name}/`);
    } else if (entry.name === 'index.html') {
      const html = await readFile(join(directory, entry.name), 'utf8');
      assert(urls.includes(`${origin}/${path}`) || /<meta name="robots" content="[^"]*noindex/.test(html), `Crawl policy: /${path}`);
    }
  }
}
await checkDirectory(fileURLToPath(root));
const image = await readFile(new URL('images/futurestack-social.png', root));
assert.equal(image.readUInt32BE(16), 1200);
assert.equal(image.readUInt32BE(20), 630);
console.log(`SEO checks passed for ${urls.length} public pages and 5 excluded routes.`);
