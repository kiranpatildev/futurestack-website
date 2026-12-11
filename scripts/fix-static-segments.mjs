import { copyFile, readdir } from 'node:fs/promises';
import { basename, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Next.js 16 can emit nested segment payloads on Windows. Add the flattened
// names the client requests so this export works on ordinary static hosts.
if (process.platform === 'win32') {
  const output = fileURLToPath(new URL('../out/', import.meta.url));

  async function visit(directory, segmentRoot) {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === '_next' || entry.name === 'images') continue;
        await visit(path, segmentRoot ?? (entry.name.startsWith('__next.') ? path : undefined));
      } else if (segmentRoot && entry.name.endsWith('.txt')) {
        const routeDirectory = join(segmentRoot, '..');
        const segments = relative(segmentRoot, path).split(sep);
        const flattened = [basename(segmentRoot), ...segments].join('.');
        await copyFile(path, join(routeDirectory, flattened));
      }
    }
  }

  await visit(output);
}
