import { readFile, writeFile } from 'node:fs/promises';

const exportDirectory = new URL('../out/', import.meta.url);
const page = await readFile(new URL('careers/position/index.html', exportDirectory), 'utf8');
const className = page.match(/<html\b[^>]*\bclass="([^"]+)"/)?.[1];
const header = page.match(/<header class="site-header"[^>]*>[\s\S]*?<\/header>/)?.[0];
const footer = page.match(/<footer class="site-footer"[^>]*>[\s\S]*?<\/footer>/)?.[0];
const styles = [...page.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/g)].map((match) => match[1]);

if (!className || !header || !footer || !styles.length) {
  throw new Error('The Careers export is missing the shared site header, footer or styles.');
}

await writeFile(new URL('career-chrome.json', exportDirectory), JSON.stringify({ className, header, footer, styles }));
