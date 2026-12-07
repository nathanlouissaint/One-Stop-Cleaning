import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { pages } from '../lib/pages.mjs';
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const results = [];
for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'tablet', width: 768, height: 1024 }, { name: 'mobile', width: 390, height: 844 }]) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: 'reduce' });
  for (const route of pages) {
    const page = await context.newPage();
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(base + route.path, { waitUntil: 'networkidle', timeout: 45000 });
    const slug = route.path === '/' ? 'home' : route.path.slice(1).replaceAll('/', '-');
    await mkdir(`qa/${viewport.name}`, { recursive: true });
    await page.locator('img[loading=lazy]').evaluateAll(images => images.forEach(image => { image.loading = 'eager'; }));
    await page.evaluate(async () => { await Promise.all([...document.images].map(image => image.decode().catch(() => {}))); });
    await page.screenshot({ path: `qa/${viewport.name}/${slug}.png`, fullPage: true });
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const overflow = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, viewport: innerWidth }));
    results.push({ viewport: viewport.name, route: route.path, status: response.status(), overflow, errors, violations: axe.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })) });
    console.log(viewport.name, route.path, response.status(), 'overflow', overflow.document > overflow.viewport, 'axe', axe.violations.length, 'errors', errors.length);
    await page.close();
  }
  await context.close();
}
await writeFile('qa/audit.json', JSON.stringify(results, null, 2));
await browser.close();
