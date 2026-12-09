import { chromium, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { pages } from '../lib/pages.mjs';
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4173';
let checks = 0;
for (const { name, engine, options } of [{ name: 'chromium', engine: chromium, options: { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' } }, { name: 'webkit', engine: webkit, options: {} }]) {
const browser = await engine.launch({ ...options, headless: true });
for (const width of [320,375,390,430,768,1024,1440,1920]) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  for (const route of pages) {
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(base + route.path, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200, `${width} ${route.path}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow ${width} ${route.path}`);
    assert.equal(await page.locator('.contact-bar').count(), 1, `contact bar ${width} ${route.path}`);
    assert.equal(await page.locator('.contact-bar-phone').getAttribute('href'), 'tel:+15129216812');
    assert.equal(await page.locator('.contact-bar-email').getAttribute('href'), 'mailto:info@onestopcleaningserv.com');
    assert.equal(await page.locator('.contact-bar-location').isVisible(), width >= 768, `location visibility ${width}`);
    assert.equal(await page.locator('.contact-bar-email span').isVisible(), width >= 768, `email text visibility ${width}`);
    assert.ok(await page.locator('.contact-bar').evaluate(el => Math.round(el.getBoundingClientRect().height) <= 40), `contact bar height ${width}`);
    assert.deepEqual(errors, []); checks++;
  }
  await page.goto(base + '/');
  if ([390,768,1440].includes(width)) {
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    const major = axe.violations.filter(item => ['critical','serious'].includes(item.impact));
    assert.deepEqual(major.map(item => item.id), [], `${name} accessibility ${width}`);
    await mkdir('qa/header-contact', { recursive: true });
    await page.screenshot({ path: `qa/header-contact/${name}-${width}.png`, fullPage: true });
    console.log(`${name} ${width}px axe: ${axe.violations.length} violations`);
  }
  if (width < 768) {
    const menu = page.locator('.menu-toggle'); await menu.click(); assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await page.locator('.nav-services summary').click(); assert.equal(await page.locator('.nav-services').getAttribute('open'), '');
    await page.keyboard.press('Escape'); assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('.mobile-action').isVisible(), true);
    const reviews = page.locator('#review-list'); const before = await reviews.evaluate(el => el.scrollLeft); await page.locator('[data-review-direction="1"]').click(); await page.waitForTimeout(100); assert.ok(await reviews.evaluate(el => el.scrollLeft) > before);
  }
  await page.locator('.faq-list summary').first().click(); assert.equal(await page.locator('.faq-list details').first().getAttribute('open'), '');
  assert.equal(await page.locator('#quote-form').count(), 0);
  assert.equal(await page.locator('.nav-cta').getAttribute('href'), '/book-a-call'); checks++;
  await context.close(); console.log(`${name} passed ${width}px`);
}
await browser.close();
}
console.log(`${checks} route and interaction groups passed across Chromium and WebKit.`);
