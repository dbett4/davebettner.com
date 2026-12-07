import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const base = process.env.SITE_URL;
assert.ok(/^https?:\/\//.test(base || ''), 'Set SITE_URL to an HTTP server serving dist.');
const out = resolve(process.env.VISITOR_JOURNEY_OUT || 'node_modules/.cache/visitor-journey');
await mkdir(out, { recursive: true });
const axeSource = await readFile(resolve('node_modules/axe-core/axe.min.js'), 'utf8');
const checks = [];
const failures = [];
const check = (condition, label, detail = '') => {
  const result = { pass: Boolean(condition), label, detail };
  checks.push(result);
  if (!result.pass) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
};

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});
const pageErrors = [];
const consoleErrors = [];
const fixtureUrl = (route) => new URL(route, base).href;
const observedPage = async (context) => {
  const page = await context.newPage();
  page.on('pageerror', (error) => pageErrors.push(`${page.url()}: ${error}`));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(`${page.url()}: ${message.text()}`);
  });
  return page;
};
const loadProductPreviews = async page => {
  for (const image of await page.locator('.selected-product img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(element => element.decode());
  }
  await page.evaluate(() => window.scrollTo(0, 0));
};

try {
  const context = await browser.newContext({ colorScheme: 'light', viewport: { width: 1440, height: 900 } });
  const page = await observedPage(context);

  await page.goto(fixtureUrl('/'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axeSource });
  const axeViolations = await page.evaluate(async () => (
    await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })
  ).violations);
  check(axeViolations.length === 0, 'homepage has no axe violations', JSON.stringify(axeViolations.map((violation) => violation.id)));

  const explore = page.getByRole('link', { name: 'View selected work', exact: true });
  check(await explore.getAttribute('href') === '#selected-work', 'primary action targets selected work');
  await explore.click();
  await page.waitForURL(fixtureUrl('/#selected-work'));
  check(await page.locator('#selected-work').isVisible(), 'primary action reaches the selected work');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Experience', exact: true }).click();
  await page.waitForURL(fixtureUrl('/experience/'));
  const careerTimeline = page.locator('.timeline');
  await careerTimeline.waitFor({ state: 'visible' });
  check(await careerTimeline.getByRole('heading', { name: 'LSL, LLP', exact: true }).isVisible(), 'career history still reaches the timeline and current employer');
  await page.locator('.timeline a[href="/experience/connected-reporting/"]').click();
  await page.waitForURL(fixtureUrl('/experience/connected-reporting/'));
  check(await page.getByRole('heading', { name: 'Connecting data collection and reporting.', exact: true }).isVisible(), 'experience reaches the customer delivery case');
  check(await page.locator('.story-brief').textContent().then(text => /Client identity and implementation materials are not public/.test(text)), 'customer case keeps the client privacy disclosure');

  await page.goto(fixtureUrl('/'), { waitUntil: 'networkidle' });
  const roleTarget = page.getByRole('heading', { name: 'Enterprise Solutions Architect & Applied AI Builder', exact: true });
  check(await roleTarget.isVisible(), 'homepage names the enterprise solutions and applied AI focus in the hero');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'AI Workflows', exact: true }).click();
  await page.waitForURL(fixtureUrl('/ai-workflows/'));
  check(await page.locator('.masthead a[aria-current="page"]').innerText() === 'AI Workflows', 'AI Workflows has its own active navigation state');
  const sectionNavigation = page.getByRole('navigation', { name: 'On this page' });
  check(await sectionNavigation.getByRole('link', { name: 'Public tools and demos', exact: true }).isVisible(), 'AI workflow sections are reachable through on-page navigation');
  check(await page.locator('.benchmark-table tbody').innerText().then(text => /Runtime\s+58\.3 seconds\s+13\.4 seconds[\s\S]*API requests\s+110\s+24[\s\S]*Checks completed\s+48\s+48/.test(text)), 'benchmark table shows matched before and after values');
  check(await page.locator('.benchmark-table caption').textContent().then(text => /Local benchmark of one matched Workiva update-and-validation run/.test(text)), 'benchmark keeps its scope limitation');
  await sectionNavigation.getByRole('link', { name: 'Public tools and demos', exact: true }).click();
  await page.waitForURL(fixtureUrl('/ai-workflows/#public-evidence'));
  check(await page.getByRole('heading', { name: 'Public tools and demos', exact: true }).isVisible(), 'section navigation reaches public technical evidence');

  await page.goto(fixtureUrl('/'), { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  check(await page.locator('.skip').evaluate((element) => element === document.activeElement), 'skip link receives first keyboard focus');
  await page.keyboard.press('Enter');
  check(await page.evaluate(() => location.hash === '#main'), 'skip link updates the URL hash');
  check(await page.locator('main#main').evaluate((element) => element === document.activeElement), 'skip destination receives programmatic focus');

  const selected = page.locator('#selected-work');
  check(await selected.getByRole('heading', { name: 'Workiva reporting automation', exact: true }).isVisible(), 'selected work includes Workiva reporting automation');
  check(await selected.getByRole('heading', { name: 'Connected-reporting implementation', exact: true }).isVisible(), 'selected work includes the connected-reporting case');
  check(await selected.getByRole('heading', { name: 'Krowbar', exact: true }).isVisible(), 'Krowbar is featured on the homepage');
  check(await selected.getByRole('link', { name: 'Visit Krowbar', exact: true }).getAttribute('href') === 'https://krowbar.app/', 'Krowbar links to its demo');
  check(await selected.locator('.selected-product img').evaluateAll(images => images.length === 1 && images[0].getAttribute('src') === '/images/selected-work/krowbar-desktop.png'), 'Krowbar uses its existing desktop screenshot');
  check(await selected.getByRole('heading', { name: /^(Homebase|Passal|Leasekite|Lockfield)$/ }).count() === 0, 'secondary projects are outside the homepage showcase');

  const desktopNames = await page.evaluate(() => [...document.querySelectorAll('.technical-work .project')].map((project) => ({
    name: project.querySelector('h3 a')?.textContent?.trim(),
    nameHref: project.querySelector('h3 a')?.getAttribute('href'),
    aboutLabel: project.querySelector('a[aria-label^="About "]')?.getAttribute('aria-label'),
    repositoryLabel: project.querySelector('a[href^="https://github.com/"]')?.getAttribute('aria-label'),
  })));
  check(desktopNames.length === 2, 'homepage retains two technical tools', JSON.stringify(desktopNames));
  check(desktopNames.every((project) => project.name && project.nameHref?.startsWith('/work/') && project.aboutLabel?.startsWith('About the project: ') && project.repositoryLabel?.startsWith('View repository: ')), 'homepage project links have contextual names', JSON.stringify(desktopNames));

  await page.goto(fixtureUrl('/work/'), { waitUntil: 'networkidle' });
  const workStructure = await page.evaluate(() => ({
    firstHeading: document.querySelector('h1')?.tagName,
    projectHeadings: [...document.querySelectorAll('.project-list .project h2')].map((heading) => ({
      text: heading.textContent?.trim(),
      href: heading.querySelector('a')?.getAttribute('href'),
    })),
    projectH3s: document.querySelectorAll('.project-list .project h3').length,
    links: [...document.querySelectorAll('.project-list .project')].map((project) => ({
      aboutLabel: project.querySelector('a[aria-label^="About "]')?.getAttribute('aria-label'),
      repositoryLabel: project.querySelector('a[href^="https://github.com/"]')?.getAttribute('aria-label'),
    })),
  }));
  check(workStructure.firstHeading === 'H1' && workStructure.projectH3s === 0, 'work project list follows h1 with h2 headings', JSON.stringify(workStructure));
  check(workStructure.projectHeadings.length === 2 && workStructure.projectHeadings.every((heading) => heading.href?.startsWith('/work/')), 'work project names are links', JSON.stringify(workStructure.projectHeadings));
  check(workStructure.links.every((project) => project.aboutLabel?.startsWith('About the project: ') && project.repositoryLabel?.startsWith('View repository: ')), 'work project links have contextual names', JSON.stringify(workStructure.links));

  const selectedProducts = await page.evaluate(() => [...document.querySelectorAll('[aria-labelledby=other-projects-heading] .selected-product')].map(product => ({
    name: product.querySelector('h3')?.textContent?.trim(),
    href: product.querySelector('.product-link')?.getAttribute('href') ?? null,
    status: product.querySelector('.product-status')?.textContent?.trim() ?? null,
    image: product.querySelector('img')?.getAttribute('src'),
  })));
  check(JSON.stringify(selectedProducts.map(p => [p.name, p.href, p.status])) === JSON.stringify([
    ['Passal', 'https://passal.app/', null],
    ['Leasekite', null, 'Work in progress'],
    ['Lockfield', 'https://lockfield.co/', null],
  ]), 'secondary projects have exact site links and honest Leasekite status', JSON.stringify(selectedProducts));
  check(selectedProducts.every(p => p.image?.startsWith('/images/selected-work/')), 'secondary projects use their existing screenshots');

  const featured = page.locator('[aria-labelledby=other-projects-heading] .featured-homebase');
  check(await featured.getByRole('heading', { name: 'Homebase', exact: true }).isVisible(), 'Homebase is available under other projects');
  check(await featured.evaluate(element => Boolean(element.compareDocumentPosition(element.parentElement.querySelector('.selected-products')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Homebase precedes the supporting products');
  await featured.getByRole('link', { name: 'Read the Homebase case study', exact: true }).click();
  await page.waitForURL(fixtureUrl('/work/homebase/'));
  check(await page.getByRole('heading', { name: 'Homebase', exact: true }).isVisible(), 'Homebase feature opens its case study');
  check(await page.locator('figcaption').textContent().then(text => /fictional work.*private/i.test(text)), 'Homebase preview discloses fictional work and private scope');
  check(await page.locator('main').textContent().then(text => /Agent execution and external integrations are still being developed and verified/.test(text)), 'Homebase distinguishes current work from unfinished integrations');

  const mobileContext = await browser.newContext({ colorScheme: 'light', viewport: { width: 320, height: 844 } });
  const mobilePage = await observedPage(mobileContext);
  await mobilePage.goto(fixtureUrl('/'), { waitUntil: 'networkidle' });
  await loadProductPreviews(mobilePage);
  check(await mobilePage.locator('.selected-product img').evaluateAll(images => images.length === 1 && images[0].currentSrc.endsWith('/krowbar-mobile.png')), 'phone uses the reviewed Krowbar mobile screenshot');
  const mobileHeader = await mobilePage.evaluate(() => {
    const header = document.querySelector('.masthead');
    const brand = document.querySelector('.masthead-brand');
    const tools = document.querySelector('.header-tools');
    const nav = document.querySelector('.masthead nav');
    const navLinks = [...document.querySelectorAll('.masthead nav a')];
    const rowOneBottom = Math.max(brand?.getBoundingClientRect().bottom ?? 0, tools?.getBoundingClientRect().bottom ?? 0);
    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      headerWidth: header?.getBoundingClientRect().width,
      brandBox: brand?.getBoundingClientRect().toJSON(),
      toolsBox: tools?.getBoundingClientRect().toJSON(),
      navBox: nav?.getBoundingClientRect().toJSON(),
      rowOneBottom,
      navCount: navLinks.length,
      navHeights: navLinks.map((link) => link.getBoundingClientRect().height),
      themeControls: document.querySelectorAll('[data-theme-toggle]').length,
      emailHeight: document.querySelector('.header-email')?.getBoundingClientRect().height,
    };
  });
  check(!mobileHeader.overflow && mobileHeader.headerWidth <= 320, '320px masthead has no horizontal overflow', JSON.stringify(mobileHeader));
  check(mobileHeader.navCount === 5 && mobileHeader.navBox.top >= mobileHeader.rowOneBottom - 1, 'mobile masthead uses two rows with full navigation and résumé below controls', JSON.stringify(mobileHeader));
  check(JSON.stringify(await mobilePage.getByRole('navigation', { name: 'Main navigation' }).getByRole('link').allTextContents()) === JSON.stringify(['Projects', 'Experience', 'AI Workflows', 'About', 'Résumé']), 'mobile navigation names the main work and customer evidence routes');
  await mobilePage.goto(fixtureUrl('/work/'), { waitUntil: 'networkidle' });
  await loadProductPreviews(mobilePage);
  check(await mobilePage.locator('[aria-labelledby=other-projects-heading] .selected-product img').evaluateAll(images => images.length === 3 && images.every(image => /-mobile\.(webp|png)$/.test(image.currentSrc))), 'phone uses the reviewed mobile screenshots for secondary projects');
  await mobilePage.goto(fixtureUrl('/ai-workflows/'), { waitUntil: 'networkidle' });
  const mobileSectionNavigation = mobilePage.getByRole('navigation', { name: 'On this page' });
  check(await mobileSectionNavigation.isVisible(), 'long AI workflow page keeps section navigation on phones');
  await mobileSectionNavigation.getByRole('link', { name: 'Public tools and demos', exact: true }).click();
  await mobilePage.waitForURL(fixtureUrl('/ai-workflows/#public-evidence'));
  check(await mobilePage.getByRole('heading', { name: 'Public tools and demos', exact: true }).isVisible(), 'phone section navigation reaches public technical evidence');
  check(mobileHeader.brandBox.width >= 44 && mobileHeader.brandBox.height >= 44 && mobileHeader.themeControls === 0 && mobileHeader.emailHeight >= 44 && mobileHeader.navHeights.every((height) => height >= 44), 'mobile masthead targets remain at least 44px without a theme control', JSON.stringify(mobileHeader));
  await mobileContext.close();

  const reducedContext = await browser.newContext({ reducedMotion: 'reduce', colorScheme: 'dark', viewport: { width: 390, height: 844 } });
  const reducedPage = await observedPage(reducedContext);
  await reducedPage.goto(fixtureUrl('/'), { waitUntil: 'networkidle' });
  const reduced = await reducedPage.evaluate(() => ({
    media: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    runningAnimations: document.getAnimations().filter((animation) => animation.playState === 'running').length,
  }));
  check(reduced.media && reduced.scrollBehavior === 'auto', 'reduced motion disables smooth scrolling', JSON.stringify(reduced));
  check(reduced.runningAnimations === 0, 'reduced motion stops running animations', JSON.stringify(reduced));
  await reducedContext.close();

  for (const shot of [
    { mode: 'light', width: 1440, height: 900, file: 'home-light-desktop.png' },
    { mode: 'dark', width: 1440, height: 900, file: 'home-dark-desktop.png' },
    { mode: 'light', width: 320, height: 844, file: 'home-light-mobile.png' },
    { mode: 'dark', width: 320, height: 844, file: 'home-dark-mobile.png' },
  ]) {
    const shotContext = await browser.newContext({ colorScheme: shot.mode, viewport: { width: shot.width, height: shot.height } });
    const shotPage = await observedPage(shotContext);
    await shotPage.goto(fixtureUrl('/'), { waitUntil: 'networkidle' });
    await shotPage.evaluate(() => document.fonts.ready);
    await loadProductPreviews(shotPage);
    await shotPage.screenshot({ path: resolve(out, shot.file), fullPage: true });
    check(await shotPage.evaluate(() => getComputedStyle(document.documentElement).colorScheme === 'light' && getComputedStyle(document.body).backgroundColor === 'rgb(255, 255, 255)' && !document.querySelector('[data-theme-toggle]')), `${shot.file} remains light for OS ${shot.mode}`);
    await shotContext.close();
  }

  await context.close();
} finally {
  await browser.close();
}

check(pageErrors.length === 0, 'browser page errors', JSON.stringify(pageErrors));
check(consoleErrors.length === 0, 'browser console errors', JSON.stringify(consoleErrors));
const result = {
  base,
  checks,
  passed: checks.filter((item) => item.pass).length,
  failed: failures.length,
  screenshot_paths: [
    resolve(out, 'home-light-desktop.png'),
    resolve(out, 'home-dark-desktop.png'),
    resolve(out, 'home-light-mobile.png'),
    resolve(out, 'home-dark-mobile.png'),
  ],
};
await writeFile(resolve(out, 'visitor-journey-checks.json'), JSON.stringify(result, null, 2));
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({ passed: result.passed, failed: result.failed, screenshots: result.screenshot_paths }, null, 2));
}
