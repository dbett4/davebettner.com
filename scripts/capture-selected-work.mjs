import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const SITE_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT_DIR = join(SITE_ROOT, 'public', 'images', 'selected-work');
const LEASEKITE_DIST = '/home/dave/.t3/projects/leasekite/application/site/dist';
const HOMEBASE_REPO = '/srv/agentops/repos/homebase';
const CHROME_PATH = '/usr/bin/google-chrome';

const VIEWPORTS = {
  desktop: { width: 1280, height: 800, expectedWidth: 2560, expectedHeight: 1600 },
  mobile: { width: 390, height: 500, expectedWidth: 780, expectedHeight: 1000 },
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const FICTIONAL_BUSINESSES = [
  'Northstar Studio',
  'Oak & Pine Apparel',
  'Fieldwork Collective',
  'Cedar Press',
];

const FICTIONAL_PROJECTS = [
  {
    title: 'Review seasonal campaign brief',
    businessIndex: 0,
    sandboxOwner: 'Randi',
    stage: 'In review',
    dueDate: '2026-12-10',
    next: 'Approve headline copy and launch schedule',
    checklist: [
      { id: 'chk-1', label: 'Confirm audience messaging', done: true },
      { id: 'chk-2', label: 'Approve headline copy and launch schedule', done: false },
    ],
  },
  {
    title: 'Finalize spring lookbook layout',
    businessIndex: 1,
    sandboxOwner: 'Dave',
    stage: 'In review',
    dueDate: '2026-12-12',
    next: 'Confirm product photography selects',
    checklist: [
      { id: 'chk-1', label: 'Lock print grid and margins', done: true },
      { id: 'chk-2', label: 'Review color proofs', done: true },
      { id: 'chk-3', label: 'Confirm product photography selects', done: false },
    ],
  },
  {
    title: 'Prepare quarterly partner onboarding',
    businessIndex: 2,
    sandboxOwner: 'Dave',
    stage: 'In progress',
    dueDate: '2026-12-15',
    next: 'Audit intake questionnaire and welcome kit',
    checklist: [
      { id: 'chk-1', label: 'Update workspace permissions', done: true },
      { id: 'chk-2', label: 'Audit intake questionnaire and welcome kit', done: false },
      { id: 'chk-3', label: 'Schedule kickoff walkthrough', done: false },
    ],
  },
  {
    title: 'Plan Q1 editorial print release',
    businessIndex: 3,
    sandboxOwner: 'Randi',
    stage: 'Planned',
    dueDate: '2026-12-20',
    next: 'Lock print specifications and timeline',
    checklist: [
      { id: 'chk-1', label: 'Lock print specifications and timeline', done: false },
      { id: 'chk-2', label: 'Confirm distributor fulfillment dates', done: false },
    ],
  },
];

const FORBIDDEN_HOMEBASE_TERMS = ['Brand by Ran', 'RIPPR', "Ran's Content Club", "Randi's Templates", 'Randi'];

async function waitForPageReady(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const viewportHeight = window.innerHeight;
    const visibleImages = Array.from(document.images).filter((img) => {
      const rect = img.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.top < viewportHeight * 1.5;
    });
    await Promise.all(
      visibleImages.map(async (img) => {
        if (img.loading === 'lazy') img.loading = 'eager';
        if (!img.complete) {
          await new Promise((done) => {
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
            setTimeout(done, 8000);
          });
        }
        try {
          await img.decode();
        } catch {
          // Ignore decode failures on SVG or already-decoded images.
        }
      }),
    );
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
  await page.waitForTimeout(250);
}

async function encodeWebp(pngBuffer, profile) {
  if (profile === 'ui') {
    const lossless = await sharp(pngBuffer).webp({ lossless: true, effort: 6 }).toBuffer();
    if (lossless.length <= 450 * 1024) {
      return { buffer: lossless, mode: 'lossless (effort 6)' };
    }
    const nearLossless = await sharp(pngBuffer).webp({ nearLossless: true, quality: 92, effort: 6 }).toBuffer();
    if (nearLossless.length <= 450 * 1024) {
      return { buffer: nearLossless, mode: 'nearLossless q92 (effort 6)' };
    }
    const highLossy = await sharp(pngBuffer).webp({ quality: 94, smartSubsample: false, effort: 6 }).toBuffer();
    return { buffer: highLossy, mode: 'q94 smartSubsample=false (effort 6)' };
  }
  const photo = await sharp(pngBuffer).webp({ quality: 92, smartSubsample: false, effort: 6 }).toBuffer();
  return { buffer: photo, mode: 'q92 smartSubsample=false (effort 6)' };
}

async function saveCapture(name, variant, pngBuffer, profile) {
  const spec = VIEWPORTS[variant];
  const { buffer, mode } = await encodeWebp(pngBuffer, profile);
  const meta = await sharp(buffer).metadata();
  if (meta.width !== spec.expectedWidth || meta.height !== spec.expectedHeight) {
    throw new Error(
      `${name}-${variant}.webp has dimensions ${meta.width}x${meta.height}, expected ${spec.expectedWidth}x${spec.expectedHeight}`,
    );
  }
  const dest = join(OUT_DIR, `${name}-${variant}.webp`);
  const tmpPath = `${dest}.${process.pid}.tmp`;
  await writeFile(tmpPath, buffer);
  await rename(tmpPath, dest);
  const kb = Number((buffer.length / 1024).toFixed(1));
  console.log(`CAPTURED ${name}-${variant}.webp ${meta.width}x${meta.height} ${kb}KB [${mode}]`);
  return { file: `${name}-${variant}.webp`, width: meta.width, height: meta.height, kb, mode };
}

async function captureUrl(browser, name, url, profile, beforeCapture) {
  const results = [];
  for (const variant of ['desktop', 'mobile']) {
    const { width, height } = VIEWPORTS[variant];
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
      if (!response || response.status() >= 400) {
        throw new Error(`Failed to load ${url}: status ${response?.status() ?? 'none'}`);
      }
      await waitForPageReady(page);
      if (beforeCapture) {
        await beforeCapture(page, variant);
        await waitForPageReady(page);
      }
      const pngBuffer = await page.screenshot({ type: 'png', fullPage: false });
      results.push(await saveCapture(name, variant, pngBuffer, profile));
    } finally {
      await context.close();
    }
  }
  return results;
}

async function startStaticServer(rootDir) {
  const resolvedRoot = resolve(rootDir);
  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
      const normalized = urlPath.replace(/^\/+/, '');
      let filePath = resolve(resolvedRoot, normalized || 'index.html');
      if (!filePath.startsWith(resolvedRoot)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      const info = await stat(filePath).catch(() => null);
      if (info?.isDirectory()) {
        filePath = join(filePath, 'index.html');
      } else if (!info && !extname(filePath)) {
        const htmlCandidate = `${filePath}.html`;
        if (await stat(htmlCandidate).catch(() => null)) {
          filePath = htmlCandidate;
        }
      }
      const body = await readFile(filePath);
      const mime = MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    }
  });
  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen);
    server.listen(0, '127.0.0.1', () => resolveListen());
  });
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind static server port');
  }
  return {
    origin: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise((done) => {
        server.close(() => done());
        server.closeIdleConnections?.();
      }),
  };
}

function tryBindPort(port) {
  return new Promise((done) => {
    const srv = createNetServer();
    srv.once('error', () => done(false));
    srv.listen(port, '127.0.0.1', () => {
      srv.close(() => done(true));
    });
  });
}

async function findFreePortPair(startPort = 5285) {
  for (let port = startPort; port < 65000; port += 2) {
    if ((await tryBindPort(port)) && (await tryBindPort(port + 1))) {
      return [port, port + 1];
    }
  }
  throw new Error('No free adjacent loopback port pair available');
}

function runCommandWithInput(cmd, args, options, stdinText) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(cmd, args, { ...options, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.once('error', rejectRun);
    child.once('close', (code) => {
      if (code === 0) resolveRun({ stdout, stderr });
      else rejectRun(new Error(`${cmd} ${args.join(' ')} exited ${code}: ${stderr || stdout}`));
    });
    child.stdin.end(stdinText);
  });
}

async function waitForHomebaseReady(origin, child, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Homebase sandbox exited early with code ${child.exitCode}`);
    }
    try {
      const [sessionRes, shellRes] = await Promise.all([
        fetch(`${origin}/api/auth/session`),
        fetch(`${origin}/`),
      ]);
      if (sessionRes.ok && shellRes.ok) {
        const payload = await sessionRes.json();
        const html = await shellRes.text();
        if (
          payload.mode === 'team' &&
          payload.access === null &&
          payload.owners &&
          payload.signIn?.password &&
          html.includes('<div id="root"')
        ) {
          return;
        }
      }
    } catch {
      // Server or Vite middleware still booting.
    }
    await new Promise((done) => setTimeout(done, 250));
  }
  throw new Error('Timed out waiting for Homebase sandbox to become ready');
}

function stripRipprScope(access) {
  if (!access || typeof access !== 'object') return access;
  const next = structuredClone(access);
  if (Array.isArray(next.user?.scope?.businesses)) {
    next.user.scope.businesses = next.user.scope.businesses.filter((name) => name !== 'RIPPR');
  }
  return next;
}

function mapOwner(value) {
  if (value === 'Dave') return 'Alex';
  if (value === 'Randi') return 'Jordan';
  return value;
}

function remapHomebasePayload(payload, businessMap) {
  const fictionalSet = new Set(FICTIONAL_BUSINESSES);
  const fallbackBusiness = FICTIONAL_BUSINESSES[0];
  const mapBusiness = (value) => {
    if (typeof value !== 'string') return value;
    if (fictionalSet.has(value)) return value;
    return businessMap.get(value) ?? fallbackBusiness;
  };

  function walkState(node) {
    if (Array.isArray(node)) {
      return node.map((item) => walkState(item));
    }
    if (!node || typeof node !== 'object') {
      return node;
    }
    const out = {};
    for (const [key, value] of Object.entries(node)) {
      if (key === 'business' && typeof value === 'string') {
        out[key] = mapBusiness(value);
      } else if (key === 'businessRegistry' && Array.isArray(value)) {
        out[key] = FICTIONAL_BUSINESSES.map((name) => ({ id: name, name }));
      } else if (key === 'businesses' && Array.isArray(value) && value.every((item) => typeof item === 'string')) {
        out[key] = [...FICTIONAL_BUSINESSES];
      } else {
        out[key] = walkState(value);
      }
    }
    return out;
  }

  const next = structuredClone(payload);
  if (next.access) {
    next.access = stripRipprScope(next.access);
  }
  if (Array.isArray(next.onboarding)) {
    next.onboarding = next.onboarding
      .map((entry) =>
        entry && typeof entry === 'object' && typeof entry.business === 'string'
          ? { ...entry, business: mapBusiness(entry.business) }
          : entry,
      )
      .filter((entry, idx, arr) => !entry?.business || arr.findIndex((other) => other?.business === entry.business) === idx);
  }
  if (next.state) {
    next.state = walkState(next.state);
    next.state.businessRegistry = FICTIONAL_BUSINESSES.map((name) => ({ id: name, name }));
    if (next.state.profile) {
      next.state.profile = { ...next.state.profile, name: 'Alex' };
    }
    if (Array.isArray(next.state.workItems)) {
      next.state.workItems = next.state.workItems.map((item) => ({
        ...item,
        business: mapBusiness(item.business),
        owner: mapOwner(item.owner),
      }));
    }
    if (Array.isArray(next.state.brandProfiles)) {
      const seen = new Set();
      next.state.brandProfiles = next.state.brandProfiles.filter((entry) => {
        if (seen.has(entry.business)) return false;
        seen.add(entry.business);
        return true;
      });
    }
  }
  return next;
}

async function captureHomebase(browser) {
  const sandboxDir = await mkdtemp(join(tmpdir(), 'homebase-capture-'));
  let serverChild = null;
  let serverLog = '';
  try {
    const ownerEmail = `sandbox-${randomBytes(8).toString('hex')}@example.test`;
    const ownerPassword = randomBytes(24).toString('base64url');
    const cleanBaseEnv = {
      PATH: process.env.PATH ?? '/usr/local/bin:/usr/bin:/bin',
      HOME: process.env.HOME ?? '/tmp',
    };

    await runCommandWithInput(
      'node',
      [
        '--import',
        'tsx',
        'server/team-cli.ts',
        '--sandbox',
        '--data-dir',
        sandboxDir,
        '--email',
        ownerEmail,
        '--name',
        'Sandbox owner',
      ],
      { cwd: HOMEBASE_REPO, env: cleanBaseEnv },
      `${ownerPassword}\n`,
    );

    const [port, publicPort] = await findFreePortPair();
    const origin = `http://127.0.0.1:${port}`;
    const serverEnv = {
      ...cleanBaseEnv,
      NODE_ENV: 'development',
      PORT: String(port),
      PUBLIC_PORT: String(publicPort),
      WORKSPACE_DATA_DIR: sandboxDir,
      HOMEBASE_AUTH: 'team',
      HOMEBASE_OUTBOUND: 'disabled',
    };

    serverChild = spawn('node', ['--import', 'tsx', 'server/index.ts'], {
      cwd: HOMEBASE_REPO,
      env: serverEnv,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    serverChild.stdout.on('data', (chunk) => {
      serverLog += chunk.toString();
    });
    serverChild.stderr.on('data', (chunk) => {
      serverLog += chunk.toString();
    });

    await waitForHomebaseReady(origin, serverChild);

    const context = await browser.newContext({
      viewport: { width: VIEWPORTS.desktop.width, height: VIEWPORTS.desktop.height },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    });

    try {
      await context.route('**/*', (route) => {
        if (route.request().url().startsWith(`${origin}/`)) {
          return route.continue();
        }
        return route.abort();
      });

      const page = await context.newPage();
      await page.goto(origin, { waitUntil: 'networkidle', timeout: 45000 });
      await page.getByLabel('Email').fill(ownerEmail);
      await page.getByLabel('Password').fill(ownerPassword);
      await page.getByRole('button', { name: 'Sign in with password', exact: true }).click();
      await page.getByRole('heading', { name: 'Work', exact: true }).waitFor({ state: 'visible', timeout: 30000 });

      const initialStateResp = await context.request.get(`${origin}/api/state`);
      if (!initialStateResp.ok()) {
        throw new Error(`Failed reading sandbox /api/state: ${initialStateResp.status()}`);
      }
      const initialPayload = await initialStateResp.json();
      const sandboxBusinesses = (initialPayload.state?.businessRegistry ?? []).map((entry) => entry.id);
      if (sandboxBusinesses.length < FICTIONAL_BUSINESSES.length) {
        throw new Error(`Expected at least ${FICTIONAL_BUSINESSES.length} sandbox businesses, found ${sandboxBusinesses.length}`);
      }

      const businessMap = new Map();
      for (let i = 0; i < FICTIONAL_BUSINESSES.length; i += 1) {
        businessMap.set(sandboxBusinesses[i], FICTIONAL_BUSINESSES[i]);
      }

      let revision = initialPayload.state.revision;
      const nowIso = new Date().toISOString();
      for (const project of FICTIONAL_PROJECTS) {
        const item = {
          id: randomUUID(),
          title: project.title,
          business: sandboxBusinesses[project.businessIndex],
          stage: project.stage,
          owner: project.sandboxOwner,
          dueDate: project.dueDate,
          notes: '',
          next: project.next,
          contentIds: [],
          checklist: project.checklist,
          archived: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        const cmdResp = await context.request.post(`${origin}/api/commands`, {
          headers: { origin },
          data: {
            revision,
            command: { type: 'work.save', item },
          },
        });
        if (!cmdResp.ok()) {
          throw new Error(`Failed seeding Homebase project "${project.title}": ${cmdResp.status()} ${await cmdResp.text()}`);
        }
        const cmdBody = await cmdResp.json();
        revision = cmdBody.state.revision;
      }

      await context.route(`${origin}/api/auth/session`, async (route) => {
        const response = await route.fetch();
        if (!response.ok()) {
          await route.fulfill({ response });
          return;
        }
        const body = await response.json();
        const remapped = { ...body, access: stripRipprScope(body.access) };
        const headers = { ...response.headers() };
        delete headers['content-length'];
        delete headers['etag'];
        await route.fulfill({
          status: response.status(),
          headers,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(remapped),
        });
      });

      await context.route(`${origin}/api/state`, async (route) => {
        const response = await route.fetch();
        if (!response.ok()) {
          await route.fulfill({ response });
          return;
        }
        const body = await response.json();
        const remapped = remapHomebasePayload(body, businessMap);
        const headers = { ...response.headers() };
        delete headers['content-length'];
        delete headers['etag'];
        await route.fulfill({
          status: response.status(),
          headers,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(remapped),
        });
      });

      await page.close();

      const results = [];
      for (const variant of ['desktop', 'mobile']) {
        const { width, height } = VIEWPORTS[variant];
        const capturePage = await context.newPage();
        await capturePage.setViewportSize({ width, height });
        try {
          await capturePage.goto(`${origin}/#Work?section=projects`, { waitUntil: 'load', timeout: 45000 });
          await capturePage.getByRole('heading', { name: 'Work', exact: true }).waitFor({ state: 'visible', timeout: 30000 });
          const projectsTab = capturePage
            .getByRole('group', { name: 'Work sections', exact: true })
            .getByRole('button', { name: 'Projects', exact: true });
          if (await projectsTab.isVisible().catch(() => false)) {
            await projectsTab.click();
          }
          await capturePage
            .getByRole('row')
            .filter({ hasText: FICTIONAL_PROJECTS[0].title })
            .first()
            .waitFor({ state: 'visible', timeout: 15000 });
          await waitForPageReady(capturePage);

          const bodyText = await capturePage.evaluate(() => document.body.innerText);
          for (const forbidden of FORBIDDEN_HOMEBASE_TERMS) {
            if (bodyText.includes(forbidden)) {
              throw new Error(`Homebase ${variant} view leaked real term "${forbidden}"`);
            }
          }

          const pngBuffer = await capturePage.screenshot({ type: 'png', fullPage: false });
          results.push(await saveCapture('homebase', variant, pngBuffer, 'ui'));
        } finally {
          await capturePage.close();
        }
      }

      return results;
    } finally {
      await context.close();
    }
  } catch (error) {
    if (serverLog) {
      console.error('Homebase sandbox log tail:\n', serverLog.slice(-1500));
    }
    throw error;
  } finally {
    if (serverChild && serverChild.exitCode === null) {
      serverChild.kill('SIGTERM');
      await new Promise((done) => {
        const timer = setTimeout(() => {
          if (serverChild.exitCode === null) serverChild.kill('SIGKILL');
          done();
        }, 5000);
        serverChild.once('close', () => {
          clearTimeout(timer);
          done();
        });
      });
    }
    await rm(sandboxDir, { recursive: true, force: true });
  }
}

async function main() {
  const requested = new Set(process.argv.slice(2).map((arg) => arg.toLowerCase()));
  const shouldRun = (name) => requested.size === 0 || requested.has(name);

  await mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });

  const summary = [];
  let leasekiteServer = null;
  try {
    if (shouldRun('lockfield')) {
      summary.push(...(await captureUrl(browser, 'lockfield', 'https://lockfield.co/', 'ui')));
    }
    if (shouldRun('krowbar')) {
      summary.push(
        ...(await captureUrl(browser, 'krowbar', 'https://krowbar.app/', 'ui', async (page, variant) => {
          if (variant === 'desktop') {
            await page.evaluate(() => {
              const nav = document.getElementById('nav');
              const demo = document.getElementById('demo');
              if (demo) {
                const navHeight = nav ? nav.getBoundingClientRect().height : 0;
                const demoTop = demo.getBoundingClientRect().top + window.scrollY;
                window.scrollTo(0, Math.max(0, Math.round(demoTop - navHeight - 16)));
              }
            });
          }
        })),
      );
    }
    if (shouldRun('passal')) {
      summary.push(...(await captureUrl(browser, 'passal', 'https://passal.app/', 'photo')));
    }
    if (shouldRun('leasekite')) {
      leasekiteServer = await startStaticServer(LEASEKITE_DIST);
      summary.push(...(await captureUrl(browser, 'leasekite', `${leasekiteServer.origin}/`, 'photo')));
    }
    if (shouldRun('homebase')) {
      summary.push(...(await captureHomebase(browser)));
    }
  } finally {
    if (leasekiteServer) await leasekiteServer.close();
    await browser.close();
  }

  console.log(`\nCAPTURE_SELECTED_WORK_PASS count=${summary.length}`);
}

await main();
