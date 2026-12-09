import { mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { validatePublicConfig } from '../lib/config.mjs';
import { pages, renderPage, sitemap } from '../lib/pages.mjs';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
const home = await readFile('index.html', 'utf8');
const indexable = process.env.BUILD_INDEXABLE === 'true';
for (const page of pages) { const dir = page.path === '/' ? 'dist' : `dist${page.path}`; await mkdir(dir, { recursive: true }); const html = renderPage(page, home); await writeFile(`${dir}/index.html`, indexable ? html : html.replace('</head>', '<meta name="robots" content="noindex, nofollow"></head>')); }
await mkdir('dist/src', { recursive: true });
const publicConfig = validatePublicConfig(process.env);
await build({ define: { __PUBLIC_CONFIG__: JSON.stringify(publicConfig) }, entryPoints: ['src/main.js'], outfile: 'dist/src/main.js', bundle: true, minify: true, format: 'esm', target: 'es2020' });
await build({ entryPoints: ['src/styles.css'], outfile: 'dist/src/styles.css', minify: true, target: 'es2020' });
const jsVersion = createHash('sha256').update(await readFile('dist/src/main.js')).digest('hex').slice(0, 12);
const cssVersion = createHash('sha256').update(await readFile('dist/src/styles.css')).digest('hex').slice(0, 12);
for (const page of pages) { const file = page.path === '/' ? 'dist/index.html' : `dist${page.path}/index.html`; const html = await readFile(file, 'utf8'); await writeFile(file, html.replace('/src/styles.css', `/src/styles.css?v=${cssVersion}`).replace('/src/main.js', `/src/main.js?v=${jsVersion}`)); }
await writeFile('dist/sitemap.xml', sitemap());
const robots = indexable ? 'User-agent: *\nAllow: /\nSitemap: https://www.onestopcleaningserv.com/sitemap.xml\n' : 'User-agent: *\nAllow: /\n';
await writeFile('dist/robots.txt', robots);
console.log('Static site built in dist/ (indexing ' + (indexable ? 'enabled' : 'disabled') + ')');
