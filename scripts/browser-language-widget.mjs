import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const base = process.env.E2E_BASE || 'http://127.0.0.1:4173';
const origin = new URL(base).origin;
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROMIUM_PATH });
const paths = ['/', '/foglalkozasok.html', '/korosztalyok.html', '/gyik.html'];

try {
  for (const profile of [
    { ...devices['iPhone SE'], locale: 'hu-HU' },
    { viewport: { width: 1440, height: 900 }, locale: 'hu-HU' },
  ]) {
    const context = await browser.newContext(profile);
    for (const path of paths) {
      const page = await context.newPage();
      page.setDefaultTimeout(7500);
      const errors = [];
      const externalRequests = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => {
        const url = new URL(request.url());
        if (url.origin !== origin && url.protocol.startsWith('http')) externalRequests.push(request.url());
      });
      await page.goto(base + path, { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: 'Nem kérem', exact: true }).click();
      const launcher = page.locator('#bmi-language-widget');
      const panel = page.locator('#bmi-language-panel');
      await launcher.focus();
      await launcher.press('Enter');
      await panel.locator('[data-provider="amaped"]').first().waitFor({ state: 'attached' });
      assert.equal(await launcher.getAttribute('aria-expanded'), 'true');
      assert.equal(await panel.locator('.bmi-lang-program').count(), 5);
      assert.equal(await panel.locator('[data-provider="amaped"]').count(), 20);
      assert.equal(await panel.locator('[data-provider="schoolverein"]').count(), 9);
      assert.equal(await panel.locator('details[open]').count(), 0);
      assert.equal(await panel.locator('button:focus').getAttribute('aria-label'), 'Bezárás');

      const seestadt = panel.locator('[data-group="Bécs · Seestadt"]');
      await seestadt.locator('summary').click();
      assert.equal(await seestadt.locator('[data-provider]').count(), 2);
      assert.match(await seestadt.innerText(), /Hétfő; Pontos időpont a szervezőnél/);
      assert.match(await seestadt.innerText(), /Szerda 16:00–17:30/);

      await panel.getByLabel('Nap szerint').check();
      const monday = panel.locator('[data-group="hetfo"]');
      await monday.locator('summary').click();
      assert.match(await monday.innerText(), /Hollandstraße 4, 1020 Wien/);
      assert.match(await monday.innerText(), /Online · Hétfő 17:30–19:00/);
      const unknown = panel.locator('[data-group="egyeztetendo"]');
      await unknown.locator('summary').click();
      assert.match(await unknown.innerText(), /5\., 9\., 11\. és 12\. osztály/);
      assert.match(await unknown.innerText(), /közzétett órarendek eltérnek/);
      assert.equal(await panel.getByText('Kerekítő Mondókázó').count(), 0);

      const sizing = await panel.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return [rect.left >= 0, rect.right <= innerWidth, rect.top >= 0, element.scrollWidth <= element.clientWidth];
      });
      assert.deepEqual(sizing, [true, true, true, true]);
      await page.keyboard.press('Escape');
      assert.equal(await launcher.getAttribute('aria-expanded'), 'false');
      assert.equal(await launcher.evaluate(element => element === document.activeElement), true);
      assert.deepEqual(errors, []);
      assert.deepEqual(externalRequests.filter(url => /amaped\.at|ungarischlernen\.at/.test(url)), []);
      console.log(path, profile.viewport.width, 'places and weekdays OK');
      await page.close();
    }
    await context.close();
  }

  for (const width of [320, 390, 768, 1440, 1920]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    for (const path of ['/', '/de/', '/en/', '/foglalkozasok.html', '/de/programs.html', '/en/programs.html', '/gdpr-ai-trust.html', '/ai-knowledge.html']) {
      const current = await context.newPage();
      const external = [];
      const errors = [];
      current.on('pageerror', e => errors.push(e.message));
      current.on('request', request => {
        const url = new URL(request.url());
        if (url.origin !== origin && url.protocol.startsWith('http')) external.push(request.url());
      });
      const response = await current.goto(base + path, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200, path);
      assert.equal(await current.locator('h1').count(), 1, path);
      if (['/', '/de/', '/en/'].includes(path)) {
        const links = current.locator('.discovery-links a');
        assert.equal(await links.count(), 3, path);
        for (const link of await links.all()) {
          const hash = await link.getAttribute('href');
          await link.focus();
          await link.press('Enter');
          assert.equal(new URL(current.url()).hash, hash);
          assert.equal(await current.locator(hash).isVisible(), true);
        }
        assert.equal(
          await current.locator('.discovery-guide').evaluate(section => [...section.querySelectorAll('.discovery-answer,.discovery-links a')].every(el => {
            const rect = el.getBoundingClientRect();
            return rect.left >= 0 && rect.right <= innerWidth + 1;
          })),
          true, path + ' guide must fit the viewport at ' + width
        );
      }
      assert.deepEqual(errors, [], path + ' browser errors');
      assert.deepEqual(external, [], path + ' unsolicited third-party requests before consent');
      await current.close();
    }
    await context.close();
    console.log('Family guide and default privacy', width, 'px · 8 routes OK');
  }

  const page = await browser.newPage();
  await page.route('**/external-education.json', route => route.fulfill({ status: 503 }));
  await page.goto(base + '/gyik.html', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Nem kérem', exact: true }).click();
  await page.locator('#bmi-language-widget').click();
  const panel = page.locator('#bmi-language-panel');
  await panel.getByText('Az AMAPED órarendje most nem tölthető be.', { exact: false }).waitFor();
  assert.equal(await panel.locator('.bmi-lang-program').count(), 5);
  assert.equal(await panel.locator('[data-provider="schoolverein"]').count(), 9);
  assert.match(await panel.getByRole('link', { name: 'AMAPED', exact: true }).getAttribute('href'), /amaped\.at/);
  console.log('Catalogue failure fallback OK');
} finally {
  await browser.close();
}
