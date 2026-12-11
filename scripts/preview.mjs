import { createReadStream } from 'node:fs';
import { access, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../out/', import.meta.url));
const port = Number(process.env.PORT || 3000);
const mime = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

try {
  await access(resolve(root, 'index.html'));
} catch {
  console.error('Run npm run build to create the static export first.');
  process.exit(1);
}

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let file;
  let status = 200;
  try {
    const { pathname, search } = new URL(request.url, 'http://localhost');
    file = resolve(root, '.' + decodeURIComponent(pathname));
    if (file !== resolve(root) && !file.startsWith(resolve(root) + sep)) throw new Error('Invalid path');
    if ((await stat(file)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        response.writeHead(308, { Location: pathname + '/' + search }).end();
        return;
      }
      file = resolve(file, 'index.html');
    }
    await access(file);
  } catch {
    status = 404;
    file = resolve(root, '404.html');
  }

  const type = mime[extname(file)] ?? 'application/octet-stream';
  response.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
  if (request.method === 'HEAD') response.end();
  else createReadStream(file).on('error', () => response.destroy()).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`FutureStack preview at http://127.0.0.1:${port}/`));
