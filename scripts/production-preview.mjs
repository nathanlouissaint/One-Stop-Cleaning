import { createServer } from 'node:http';
import { validatePrivateConfig } from '../lib/config.mjs';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createLimiter, handleQuote } from '../lib/quote.mjs';
const root = resolve('dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
validatePrivateConfig(process.env);
const limiter = createLimiter();
// Indexable mode is for a separate, loopback-only Lighthouse test server.
const indexableTest = process.env.QA_INDEXABLE === 'true';
createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/api/quote') return await handleQuote(request, response, { limiter });
    if (path === '/robots.txt' && indexableTest) { response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); return response.end('User-agent: *\nAllow: /\n'); }
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405); return response.end(); }
    const relative = path === '/' ? '/index.html' : extname(path) ? path : `${path}/index.html`;
    const file = resolve(root, `.${relative}`);
    if (!file.startsWith(root + sep)) { response.writeHead(404); return response.end(); }
    const body = await readFile(file);
    const compress = /\bgzip\b/.test(request.headers['accept-encoding'] || '') && body.length > 1024;
    const headers = { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': path.startsWith('/src/') ? 'public, max-age=3600' : 'no-cache', 'Vary': 'Accept-Encoding' };
    if (!indexableTest) headers['X-Robots-Tag'] = 'noindex, nofollow';
    if (compress) headers['Content-Encoding'] = 'gzip';
    response.writeHead(200, headers);
    response.end(request.method === 'HEAD' ? undefined : compress ? gzipSync(body) : body);
  } catch { response.writeHead(404); response.end('Not found'); }
}).listen(Number(process.env.QA_PORT || 4174), '127.0.0.1', () => console.log(`Built preview: http://127.0.0.1:${process.env.QA_PORT || 4174}`));
