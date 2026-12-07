import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { validatePublicConfig } from '../lib/config.mjs';
import { pages, renderPage, sitemap } from '../lib/pages.mjs';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
const home = await readFile('index.html', 'utf8');
for (const page of pages) { const dir = page.path === '/' ? 'dist' : `dist${page.path}`; await mkdir(dir, { recursive: true }); await writeFile(`${dir}/index.html`, renderPage(page, home)); }
await mkdir('dist/src', { recursive: true });
const publicConfig = validatePublicConfig(process.env);
await build({ define: { __PUBLIC_CONFIG__: JSON.stringify(publicConfig) }, entryPoints: ['src/main.js'], outfile: 'dist/src/main.js', bundle: true, minify: true, format: 'esm', target: 'es2020' });
await build({ entryPoints: ['src/styles.css'], outfile: 'dist/src/styles.css', minify: true, target: 'es2020' });
await writeFile('dist/sitemap.xml', sitemap());
const robots = process.env.BUILD_INDEXABLE === 'true' ? 'User-agent: *\nAllow: /\nSitemap: https://www.onestopcleaningserv.com/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n';
await writeFile('dist/robots.txt', robots);
console.log('Static site built in dist/ (indexing ' + (process.env.BUILD_INDEXABLE === 'true' ? 'enabled' : 'disabled') + ')');
