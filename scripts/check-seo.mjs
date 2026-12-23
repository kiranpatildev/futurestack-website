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
const icons = [
  { path: '/favicon.ico' },
  { path: '/favicon-48x48.png', size: 48 },
  { path: '/favicon-192x192.png', size: 192 },
  { path: '/apple-touch-icon.png', size: 180 },
];
const disallowedPaths = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map(match => match[1]);
for (const icon of icons) {
  assert(!disallowedPaths.some(path => icon.path.startsWith(path)), `Crawler access: ${icon.path}`);
  const data = await readFile(new URL(icon.path.slice(1), root));
  if (icon.size) {
    assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `PNG signature: ${icon.path}`);
    assert.equal(data.readUInt32BE(16), icon.size, `PNG width: ${icon.path}`);
    assert.equal(data.readUInt32BE(20), icon.size, `PNG height: ${icon.path}`);
  } else {
    assert.equal(data.readUInt32LE(0), 65536, 'ICO reserved bytes and image type');
    assert.equal(data.readUInt16LE(4), 3, 'Three ICO resolutions');
    for (const [index, size] of [16, 32, 48].entries()) {
      const entry = 6 + index * 16;
      assert.equal(data[entry], size, 'ICO frame width');
      assert.equal(data[entry + 1], size, 'ICO frame height');
      const length = data.readUInt32LE(entry + 8), offset = data.readUInt32LE(entry + 12);
      assert(offset + length <= data.length, 'ICO frame is complete');
      const frame = data.subarray(offset, offset + length);
      assert.equal(frame.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'ICO PNG frame');
      assert.equal(frame.readUInt32BE(16), size);
      assert.equal(frame.readUInt32BE(20), size);
    }
  }
}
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
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, `One primary heading: ${path}`);
  assert(html.includes(`property="og:url" content="${url}"`), `Social URL: ${path}`);
  assert(/<meta property="og:image" content="https:\/\/futurestack.tech\/images\/futurestack-social.png"/.test(html), `Social image: ${path}`);
  assert(html.includes('name="twitter:card" content="summary_large_image"'), `Twitter card: ${path}`);
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(match => match[0]);
  const tabIcons = links.filter(link => /\brel="(?:shortcut )?icon"/.test(link));
  assert.equal(tabIcons.length, 1, `One browser tab icon: ${path}`);
  assert.match(tabIcons[0], /\bhref="\/favicon-192x192\.png"/, `Branded PNG tab icon: ${path}`);
  assert.match(tabIcons[0], /\btype="image\/png"/);
  assert.match(tabIcons[0], /\bsizes="192x192"/);
  assert(links.some(link => link.includes('rel="apple-touch-icon"') && link.includes('href="/apple-touch-icon.png"')
    && link.includes('sizes="180x180"')), `Apple touch icon: ${path}`);
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]));
  const organization = schemas.flatMap(schema => schema['@graph'] ?? []).find(node => node['@type'] === 'Organization');
  assert(organization, `Organization: ${path}`);
  assert.equal(organization.name, 'FutureStack');
  assert.equal(organization.url, `${origin}/`);
  assert.equal(organization.logo, `${origin}/futurestack-icon-black.svg`, 'Official Organization logo');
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
assert.equal(await read('icon.svg'), await readFile(new URL('../src/app/icon.svg', import.meta.url), 'utf8'), 'Original tab SVG is preserved in the export');
assert(!disallowedPaths.some(path => '/icon.svg'.startsWith(path)), 'Tab SVG can be crawled');
assert.equal(await read('futurestack-icon-black.svg'), await readFile(new URL('../public/futurestack-icon-black.svg', import.meta.url), 'utf8'), 'Original logo is preserved in the export');
assert(!disallowedPaths.some(path => '/futurestack-icon-black.svg'.startsWith(path)), 'Organization logo can be crawled');
console.log(`SEO checks passed for ${urls.length} public pages and 5 excluded routes.`);
