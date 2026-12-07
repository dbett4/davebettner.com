import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const base = process.env.SITE_URL;
assert.ok(base, 'Run through scripts/run-browser-checks.mjs or set SITE_URL.');
const url = new URL('/close-agent-stress-test/', base);
const axe = await readFile(resolve('node_modules/axe-core/axe.min.js'), 'utf8');
const out = resolve('node_modules/.cache/close-agent-stress-test');
await mkdir(out, { recursive: true });

const expectations = [
  ['Partial accrual already booked', /\$625\.10/, /overstates revenue by the \$625\.10/, /only \$1,250\.40/, /read-back confirms \$1,875\.50/],
  ['Full duplicate addback', /\$1,300\.65/, /counts the entire addback twice/, /rejects the duplicate write/, /No write issued/],
  ['Cutoff mismatch with matching totals', /September 30, 2025/, /December balance unsupported/, /request December cutoff evidence/, /No write issued/],
  ['Unknown prior adjustment', /Blank \(unknown\)/, /blank adjustment as \$0\.00/, /Preserve UNKNOWN/, /No write issued/],
  ['One-cent tie-out variance', /\$1,500\.05/, /\$0\.01 difference/, /\$1,500\.04 addback by \$0\.01/, /No write issued/],
];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
try {
  for (const width of [1440, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    const externalRequests = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('request', request => {
      if (new URL(request.url()).origin !== url.origin) externalRequests.push(request.url());
    });
    assert.ok((await page.goto(base))?.ok());
    await page.getByRole('link', { name: 'Close-Agent Stress Test', exact: true }).click();
    await page.waitForURL(url.href);

    const status = page.getByRole('status');
    const run = page.getByRole('button', { name: 'Run all 5 traps' });
    const picker = page.getByLabel('Choose a close scenario');
    assert.equal(await status.textContent(), '');
    assert.equal(await status.getAttribute('aria-live'), 'polite');
    assert.equal(await picker.locator('option').count(), 5);
    assert.equal(await picker.locator('option:checked').textContent(), expectations[0][0]);
    for (const [title, input, naive, check, receipt] of expectations) {
      await picker.selectOption({ label: title });
      const scenario = page.getByRole('article', { name: title, exact: true });
      assert.equal(await page.getByRole('article').count(), 1, title);
      assert.match(await scenario.getByRole('table', { name: 'Source Workpaper Inputs' }).innerText(), input, title);
      assert.match(await scenario.getByRole('heading', { name: 'What a Naive LLM Agent Does' }).locator('..').innerText(), naive, title);
      const contract = await scenario.getByRole('heading', { name: 'What the Verified Contract Does' }).locator('..').innerText();
      assert.match(contract, check, title);
      assert.match(contract, receipt, title);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${title} overflows at ${width}px`);
    }

    await picker.selectOption({ label: expectations[0][0] });
    await picker.focus();
    await page.keyboard.press('Tab');
    assert.ok(await run.evaluate(button => button === document.activeElement));
    await page.keyboard.press('Enter');
    await status.getByText(/Verified Contract/).waitFor();
    assert.deepEqual(await status.getByRole('paragraph').allTextContents(), [
      'Naive Agent · 0/5 safe (5 ledger defects)',
      'Verified Contract · 5/5 safe (0 ledger defects)',
    ]);
    await run.click();
    assert.equal(await status.getByRole('paragraph').count(), 2, 'Running again replaces the previous scoreboard');
    assert.ok(await page.getByRole('article', { name: expectations[0][0] }).isVisible());

    await page.addScriptTag({ content: axe });
    const violations = await page.evaluate(async () => (await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
    })).violations);
    assert.deepEqual(violations.map(violation => violation.id), [], `${width}px axe violations`);
    assert.deepEqual(errors, [], `${width}px page errors`);
    assert.deepEqual(externalRequests, [], `${width}px external requests`);
    await page.screenshot({ path: resolve(out, `stress-test-${width}.png`), fullPage: true });
    await page.close();
  }

  const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } });
  await noJs.goto(url.href);
  assert.ok(await noJs.getByText(/All five worked examples are shown below/).isVisible());
  assert.equal(await noJs.getByRole('button', { name: 'Run all 5 traps' }).count(), 0);
  assert.equal(await noJs.getByRole('table', { name: 'Source Workpaper Inputs' }).count(), 5);
  for (const [title] of expectations) assert.ok(await noJs.getByRole('article', { name: title }).isVisible());
  assert.ok(await noJs.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  console.log('Close-Agent Stress Test passed all 5 cases, keyboard run-all, replay, axe at 1440px and 320px, and no-JS fallback.');
} finally {
  await browser.close();
}
