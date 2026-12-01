/* Retired on 1 Dec 2026 (owner: « one app only »): curriculum.html and curriculum-play.html now forward to the
 * 100-mission path (parcours.html), whose own suites live in tools/parcours/. The first curriculum's browser checks
 * are in git history (before the commit « Parcours UX r2 plan … »); this file now checks the forwarding only. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.LICORNE_TEST_URL ?? 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: process.env.LICORNE_CHROME_PATH });
try {
  const page = await browser.newPage();
  for (const [from, to] of [['curriculum.html#C1-U02', 'parcours.html'], ['curriculum.html?test=1', 'parcours.html?test'], ['curriculum-play.html?unite=C7-U06&bloc=4', 'parcours.html'], ['curriculum-play.html?tout', 'parcours.html?tout']]) {
    await page.goto(new URL(from, base).href);
    await page.waitForURL(url => url.pathname.endsWith('/parcours.html'), { timeout: 10000 });
    const url = new URL(page.url());
    assert.equal(url.pathname.split('/').pop() + url.search, to, from);
  }
  console.log('curriculum pages forward to parcours.html');
} finally { await browser.close(); }
