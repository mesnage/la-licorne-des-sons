// Run against tools/serve.py. Supply Playwright with NODE_PATH if needed.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ executablePath: process.env.LICORNE_CHROME_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const base = process.env.LICORNE_TEST_URL ?? 'http://127.0.0.1:8080/';
  await page.goto(base);
  await page.getByRole('link', { name: /La lettre cachée/ }).click();
  await page.getByRole('heading', { name: 'La lettre cachée' }).waitFor();
  for (let level = 1; level <= 3; level++) {
    await page.locator('#levelChoices button').nth(level - 1).click();
    for (let round = 1; round <= 4; round++) {
      assert.equal(await page.locator('.missing-word-card').count(), level);
      const cards = page.locator('.missing-word-card');
      for (let i = 0; i < level; i++) {
        const card = cards.nth(i);
        const target = await card.locator('.missing-model').evaluate(node => node.lastChild.textContent);
        const letters = await card.locator('.missing-word span').allTextContents();
        const answer = target[letters.indexOf('?')];
        const options = card.locator('.missing-letter-choices button');
        assert.equal(await options.count(), 3);
        if (round === 1) {
          const wrong = options.filter({ hasText: new RegExp(`^[^${answer}]$`) }).first();
          await wrong.click();
          assert.equal(await card.getAttribute('data-solved'), null);
          assert.equal(await card.locator('.missing-model').isVisible(), true);
          assert.equal(await page.locator('#nextRound').isHidden(), true);
        }
        await card.getByRole('button', { name: `Lettre ${answer}`, exact: true }).click();
        assert.equal(await card.getAttribute('data-solved'), 'true');
        assert.equal(await options.first().isDisabled(), true);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'No horizontal overflow');
      await page.locator('#nextRound').click();
    }
    assert.equal(await page.locator('#finishScreen').isVisible(), true);
    await page.locator('#finishLevels').click();
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator('#levelChoices button').nth(2).click();
  await page.screenshot({ path: '/private/tmp/missing-letters-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '/private/tmp/missing-letters-mobile.png', fullPage: true });
  assert.deepEqual(errors, []);
  console.log('Browser: menu tile, all three levels, retries, completion, navigation and mobile layout passed.');
} finally { await browser.close(); }
