import { createServer } from 'node:http';
import { validatePrivateConfig, validatePublicConfig } from './lib/config.mjs';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { createLimiter, handleQuote } from './lib/quote.mjs';
import { pages, renderPage, sitemap } from './lib/pages.mjs';
const root = process.cwd();
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8' };
validatePrivateConfig(process.env);
const publicConfig = validatePublicConfig(process.env);
const limit = createLimiter();
createServer(async (request, response) => {
  const production = process.env.NODE_ENV === 'production';
  if (!production) response.setHeader('X-Robots-Tag', 'noindex, nofollow');
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname === '/api/quote') return await handleQuote(request, response, { limiter: limit });
    if (pathname === '/src/config.js') { response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' }); return response.end(`export const publicConfig = Object.freeze(${JSON.stringify(publicConfig)});`); }
    if (pathname === '/robots.txt' && !production) { response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); return response.end('User-agent: *\nDisallow: /\n'); }
    if (request.method !== 'GET' && request.method !== 'HEAD') { response.writeHead(405); return response.end(); }
    const route = pages.find(page => page.path === pathname);
    if (route) { const home = await readFile(resolve(root, 'index.html'), 'utf8'); const html = renderPage(route, home); response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return response.end(request.method === 'HEAD' ? undefined : html); }
    if (pathname === '/sitemap.xml') { response.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' }); return response.end(request.method === 'HEAD' ? undefined : sitemap()); }
    // Serve only public assets; never expose environment files or source-side server code.
    if (pathname !== '/' && pathname !== '/index.html' && pathname !== '/robots.txt' && pathname !== '/sitemap.xml' && !/^\/src\/[a-zA-Z0-9._-]+\.(js|css)$/.test(pathname)) { response.writeHead(404); return response.end('Not found'); }
    const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    if (!file.startsWith(root + sep)) throw new Error('Invalid path');
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch { if (!response.headersSent) response.writeHead(500); response.end('Server error'); }
}).listen(process.env.PORT || 4173, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${process.env.PORT || 4173}`));
