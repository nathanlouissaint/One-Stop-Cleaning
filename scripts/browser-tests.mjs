import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pages } from '../lib/pages.mjs';
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4173';
let checks = 0;
for (const width of [320,375,390,430,768,1024,1440,1920]) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  for (const route of pages) {
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(base + route.path, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, `${width} ${route.path}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow ${width} ${route.path}`);
    assert.deepEqual(errors, []); checks++;
  }
  await page.goto(base + '/');
  if (width < 768) {
    const menu = page.locator('.menu-toggle'); await menu.click(); assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await page.locator('.nav-services summary').click(); assert.equal(await page.locator('.nav-services').getAttribute('open'), '');
    await page.keyboard.press('Escape'); assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('.mobile-action').isVisible(), true);
    const reviews = page.locator('#review-list'); const before = await reviews.evaluate(el => el.scrollLeft); await page.locator('[data-review-direction="1"]').click(); await page.waitForTimeout(100); assert.ok(await reviews.evaluate(el => el.scrollLeft) > before);
  }
  await page.locator('.faq-list summary').first().click(); assert.equal(await page.locator('.faq-list details').first().getAttribute('open'), '');
  await page.locator('#quote-form button').click(); assert.match(await page.locator('#form-status').innerText(), /correct/);
  await page.locator('[name=name]').fill('Test'); await page.locator('[name=email]').fill('test@example.com'); await page.locator('[name=phone]').fill('5125550100');
  await page.locator('[name=property]').selectOption({label:'Residential'}); await page.locator('[name=service]').selectOption({label:'Residential Cleaning'}); await page.locator('[name=frequency]').selectOption({label:'Recurring'});
  await page.locator('#quote-form button').click(); await page.waitForFunction(() => /not available|Too many requests/.test(document.querySelector('#form-status').textContent)); checks++;
  await context.close(); console.log(`Passed ${width}px`);
}
console.log(`${checks} route and interaction groups passed.`);
await browser.close();
