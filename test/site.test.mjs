import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { business, reviews } from '../src/data.js';
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
test('all in-page navigation targets exist', () => { const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1])); for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(target), `Missing ${target}`); });
test('contact links and review data use confirmed information', () => { assert.equal(business.phone, '+15129216812'); assert.equal(business.email, 'info@onestopcleaningserv.com'); assert.ok(html.includes('tel:' + business.phone)); assert.ok(html.includes('mailto:' + business.email)); assert.equal(reviews.length, 4); assert.equal(reviews.filter(review => review.verified).length, 2); });
test('menu and FAQ expose accessible native controls', () => { assert.match(html, /aria-expanded="false" aria-controls="primary-navigation"/); assert.equal([...html.matchAll(/<details>/g)].length, 6); assert.equal([...html.matchAll(/<summary>/g)].length, 6); });
