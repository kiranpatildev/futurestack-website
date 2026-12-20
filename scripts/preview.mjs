import { createReadStream } from 'node:fs';
import { access, stat } from 'node:fs/promises';
import { createServer, request as httpRequest } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../out/', import.meta.url));
const port = Number(process.env.PORT || 3000);
const backend = process.env.PREVIEW_API_ORIGIN ? new URL(process.env.PREVIEW_API_ORIGIN) : null;
if (backend && (backend.protocol !== 'http:' || backend.hostname !== '127.0.0.1' || backend.pathname !== '/'
  || backend.username || backend.password || backend.search || backend.hash)) {
  throw new Error('PREVIEW_API_ORIGIN must be a loopback HTTP origin such as http://127.0.0.1:8000.');
}
const mime = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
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
  let url;
  try {
    url = new URL(request.url, 'http://localhost');
  } catch {
    response.writeHead(400).end();
    return;
  }
  const { pathname, search } = url;
  if (backend && (pathname.startsWith('/api/') || pathname.startsWith('/careers/roles/') || pathname === '/careers-sitemap.xml')) {
    const upstream = httpRequest(new URL(pathname + search, backend), {
      method: request.method,
      headers: Object.fromEntries(Object.entries(request.headers).filter(([name]) =>
        ['accept', 'content-type', 'content-length', 'idempotency-key', 'user-agent'].includes(name),
      )),
      timeout: 25000,
    }, (result) => {
      response.writeHead(result.statusCode, result.headers);
      result.pipe(response);
    });
    upstream.on('timeout', () => upstream.destroy());
    upstream.on('error', () => {
      if (response.headersSent) return response.destroy();
      response.writeHead(503, { 'Content-Type': 'application/json' }).end(JSON.stringify({
        ok: false, error: { message: 'The local Django server is unavailable.' },
      }));
    });
    request.on('aborted', () => upstream.destroy());
    request.pipe(upstream);
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let file;
  let status = 200;
  try {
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
