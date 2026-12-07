import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const read = p => fs.readFileSync(p, 'utf8');
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

test('public identity leads with AI tools, writing, and accurate history without job-search boilerplate', () => {
  const robots = read('dist/robots.txt');
  assert.match(robots, /^Allow: \/$/m);
  assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/m);
  assert.match(robots, /Sitemap: https:\/\/davebettner\.com\/sitemap-index\.xml/);

  const home = read('dist/index.html');
  assert.match(home, /I build AI tools and agent workflows\./);
  assert.match(home, /Practical software and agent workflows for finance, reporting, and business operations, grounded in a decade of enterprise Workiva delivery\./);
  assert.doesNotMatch(home, /targeting forward deployed engineering/i);
  assert.doesNotMatch(home, /6[-–]12 concurrent/i);
  assert.doesNotMatch(home, /five-person implementation team/i);
  assert.doesNotMatch(home, /looking for my next role/i);

  const mainNav = home.match(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/)?.[1] ?? '';
  assert.match(mainNav, />Projects<\/a>/);
  assert.match(mainNav, />Writing<\/a>/);
  assert.match(mainNav, />AI Workflows<\/a>/);
  assert.match(mainNav, />Experience<\/a>/);
  assert.match(mainNav, />About<\/a>/);
  assert.doesNotMatch(mainNav, />Notes<\/a>|>Now<\/a>|>Résumé<\/a>/);

  assert.ok(home.indexOf('id="selected-work"') < home.indexOf('id="writing"'), 'selected work precedes writing');
  assert.ok(home.indexOf('id="writing"') < home.indexOf('id="tools"'), 'writing precedes tools and walkthroughs');
  assert.match(home, /href="#selected-work"[^>]*>View projects/);
  assert.match(home, /href="\/notes\/"[^>]*>Read writing/);
  assert.match(home, /Based in Des Moines/);

  const notesIndex = read('dist/notes/index.html');
  assert.match(notesIndex, /<a href="\/notes\/" aria-current="page">Writing<\/a>/);
  assert.match(notesIndex, /<h1>Writing<\/h1>/);

  const crosspost = read('dist/notes/workiva-agent-studio/index.html');
  assert.match(crosspost, /<link rel="canonical" href="https:\/\/lockfield\.co\/insights\/workiva-agent-studio\/">/);
  assert.match(crosspost, /"isBasedOn":"https:\/\/lockfield\.co\/insights\/workiva-agent-studio\/"/);
  assert.match(crosspost, /Originally published on <a href="https:\/\/lockfield\.co\/insights\/workiva-agent-studio\/">Lockfield<\/a>/);

  const originalNote = read('dist/notes/homebase-promises/index.html');
  assert.match(originalNote, /<link rel="canonical" href="https:\/\/davebettner\.com\/notes\/homebase-promises\/">/);
  assert.doesNotMatch(originalNote, /Originally published on/);

  const workflowPage = read('dist/ai-workflows/index.html');
  assert.match(workflowPage, /<a href="\/ai-workflows\/" aria-current="page">AI Workflows<\/a>/);
  assert.match(workflowPage, /Matched Workiva update-and-validation operation\. Both runs completed the same 48 checks\./);
  assert.match(workflowPage, /58\.3 seconds/);
  assert.match(workflowPage, /13\.4 seconds/);
  assert.match(workflowPage, /110/);
  assert.match(workflowPage, /24/);
  assert.match(workflowPage, /does not establish whole-engagement time savings or labor savings/);

  const experience = read('dist/experience/index.html');
  assert.match(experience, /href="\/experience\/connected-reporting\/"/);
  assert.doesNotMatch(experience, /6[-–]12 concurrent/i);

  const mcp = read('dist/work/regulated-reporting-mcp/index.html');
  assert.match(mcp, /confirmation supplied by the caller/);
  assert.match(mcp, /other tools return receipts or readback according to their contracts/);
  assert.doesNotMatch(mcp, /default tools check approval before writes and read the result back/);

  const about = read('dist/about/index.html');
  assert.match(about, /I studied accounting\. My career has been in software implementation and customer delivery\./);
  assert.match(about, /Master of Accounting/);
  assert.match(about, /B\.S\. in Accounting/);
  assert.doesNotMatch(about, /enterprise implementation leadership, solutions architecture, and applied AI roles/i);
  assert.ok(about.indexOf('I carry product decisions through implementation') < about.indexOf('Accounting education'), 'product contribution leads the about page');

  for (const route of ['', 'experience/', 'work/', 'fit/', 'about/', 'notes/']) {
    const page = read('dist/' + route + 'index.html');
    assert.doesNotMatch(page, /\b(?:an|former|practicing|practising) accountant\b|Accounting background\.|Accounting, technology, and customer delivery/i);
    assert.match(page, /Dave Bettner builds AI tools and agent workflows/);
    assert.match(page, /"jobTitle":"AI tools and agent-workflow builder"/);
    assert.doesNotMatch(page, /"jobTitle":"(?:Forward Deployed Engineer|Accountant|CPA)"/i);
    assert.doesNotMatch(page, /<meta[^>]+name="robots"[^>]+noindex/);
    assert.doesNotMatch(page, /class="(?:eyebrow|section-index|rule-number)"/);
  }

  const projects = read('dist/work/index.html');
  assert.match(projects, /personal projects/i);
  assert.match(projects, /synthetic|mock/i);
  assert.doesNotMatch(home, /0-to-1|PROOF TRAVELS|Operating rules|FIRST 90 DAYS/);
});

test('download is the source-bound AI-workflow resume and previous sources are retained', () => {
  // Verified against Dave's supplied PDF and the imported repository copy.
  // A private attachment path is neither available nor appropriate in release/CI.
  const suppliedDigest = 'e23cee694991e19d6a3bbc18f4bc18744e5c41a84b6dd4982e46bc06c0a7ec4c';
  assert.equal(hash('resume/dave-bettner-current.pdf'), suppliedDigest);
  const publicDigest = '53fe842ccc5d560af349d2c627397c84dffe91965fbd20eae16067ada68ff4a0';
  assert.equal(hash('resume/dave-bettner-public.pdf'), publicDigest);
  const designDigest = '53d16be1c62d918bc73dd1ed64fc2c70c9b8ddbfdf6e609905f26d37c6e17d19';
  assert.equal(hash('resume/dave-bettner-design-engineering.pdf'), designDigest);
  const manifest = JSON.parse(read('resume/ai-workflows-manifest.json'));
  for (const field of ['source', 'html', 'css', 'font', 'pdf']) {
    assert.equal(hash(manifest[field]), manifest[field + 'Sha256'], field);
  }
  assert.equal(hash('public/dave-bettner-resume.pdf'), manifest.pdfSha256);
  assert.equal(hash('dist/dave-bettner-resume.pdf'), manifest.pdfSha256);
});

test('homepage serves the recorded workstation loop with a matching poster', () => {
  const home = read('dist/index.html');
  assert.match(home, /class="scene-render"[^>]+src="\/images\/workstation-loop-poster\.webp"/);
  assert.match(home, /srcset="\/images\/workstation-loop-poster-760\.webp 760w, \/images\/workstation-loop-poster\.webp 1254w"/);
  assert.match(home, /class="brand masthead-brand"[^>]+href="\/"[^>]+aria-label="Dave Bettner home"[^>]*><img[^>]+src="\/images\/dave-bettner-headshot-20260808-square\.webp"/);
  assert.match(home, /href="\/dave-bettner-resume\.pdf" download/);
  assert.doesNotMatch(home, /Private design study|private concept|<canvas/i);
  assert.match(home, /data-src="\/video\/workstation-loop\.mp4"/);
  assert.match(home, /<video class="workstation-video"[^>]+\bloop\b/);
  const unit = home.slice(home.indexOf('data-workstation'), home.indexOf('</video>'));
  assert.doesNotMatch(unit, /<button|\bcontrols\b/, 'The hero loop has no playback controls');
  // The committed media are exactly what the rig's manifest recorded.
  const manifest = JSON.parse(read('animation/workstation-loop/render.json'));
  for (const asset of [manifest.video, ...manifest.posters]) {
    assert.equal(hash(asset.path), asset.sha256, asset.path);
    assert.equal(hash('dist/' + asset.path.replace(/^public\//, '')), asset.sha256, 'dist copy of ' + asset.path);
  }
  assert.equal(manifest.frames, 240);   // 10 s at the generated dog clip's 24 fps
  assert.ok(manifest.dogClip && manifest.dogClip.frames_used === 240, 'the generated dog clip spans the loop');
  assert.equal(manifest.period, 10);
});

test('npm test runs every browser verifier in scripts/', () => {
  const suite = read('scripts/run-browser-checks.mjs');
  const verifiers = fs.readdirSync('scripts').filter(name => /^verify-.+\.(mjs|py)$/.test(name));
  assert.ok(verifiers.length > 0);
  assert.deepEqual(verifiers.filter(name => !suite.includes(`'scripts/${name}'`)), [], 'every verifier is run by run-browser-checks.mjs or removed');
});
