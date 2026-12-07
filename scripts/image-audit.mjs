import { chromium } from 'playwright';
import { pages } from '../lib/pages.mjs';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const results = [];
for (const route of pages) {
 const page = await context.newPage(); await page.goto('http://127.0.0.1:4174' + route.path, { waitUntil: 'domcontentloaded' });
 await page.locator('img').evaluateAll(images => images.forEach(img => { img.loading = 'eager'; }));
 await page.evaluate(async () => Promise.all([...document.images].map(img => img.decode().catch(() => {}))));
 const images = await page.locator('img').evaluateAll(items => items.map(img => ({ url: img.currentSrc, width: img.naturalWidth, height: img.naturalHeight, loading: img.loading, broken: !img.naturalWidth })));
 results.push({ route: route.path, images }); await page.close();
}
await writeFile('qa/image-audit.json', JSON.stringify(results, null, 2));
const broken = results.flatMap(item => item.images.filter(image => image.broken).map(image => `${item.route} ${image.url}`));
console.log(broken.length ? `Broken images: ${broken.join(', ')}` : 'All page images loaded successfully.');
await browser.close(); if (broken.length) process.exitCode = 1;
