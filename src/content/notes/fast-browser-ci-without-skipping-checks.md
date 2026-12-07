---
title: "Fast browser CI without skipping checks"
description: "What 150 GitHub Actions runs showed about duplicate builds, browser test scheduling, and a flaky video loop check."
date: '2026-12-06'
project: ai-workflows
draft: false
---

This site's Verify workflow built the site twice. The build step produced the pages, then `npm test` generated the résumé PDF again, ran `astro check` and `astro build` again, and ran nine browser checks in sequence. The second build was part of the Test step, so the workflow's timing made it easy to miss.

## Measure waiting, setup and running separately

I audited 150 completed GitHub Actions runs from August 11 to November 10, 2026. Older runs used earlier versions of Verify, so I used the last 60 as the baseline. That includes 56 pushes and four pull requests. Workflow wall time was 384 seconds at p50 and 454 at p95.

For the Verify job, waiting took 3 seconds at p50 and 4 at p95. Setup took 64 and 94 seconds. Running took 306 and 375 seconds. The Test step alone took 295 seconds at p50 and 358 at p95, about 77% of the job at the median. That was the step with the duplicate build and the sequential browser checks.

Setup had two obvious places to look. Installing `ffmpeg` through `apt` took 24 seconds at p50 and 50 at p95. Downloading Playwright Chromium took 17 and 20 seconds. Every suite already launched the runner's `/usr/bin/google-chrome`.

## Run the suites in parallel against one server

Verify now builds once and calls `npm run test:suites` on that build. The browser runner starts one local HTTP server over `dist/`. It gives each suite the same `SITE_URL` and runs up to four worker processes by default, depending on the available CPU parallelism.

I ran the slowest suites first. On a four-core local run, `verify-ramp-profile` and `verify-theme` took 142 and 136 seconds on their own. Starting them together gives the other workers time to finish shorter checks. The fade check still runs after its capture script because it reads the capture's output. The shared server answers HTTP Range requests so the media checks can seek in the homepage video.

Setup now downloads a pinned static `ffmpeg` binary, verifies its SHA-256 digest, and uses the Chrome already on the runner.

## Set hard budgets that fail the job

The first step records `JOB_START`. The workflow calls `scripts/ci-budget.sh` after setup with a 30-second budget and again at the end of Verify with a 210-second budget. If either limit is exceeded, the script fails the job and prints the elapsed time and the audit command for finding which step grew. The workflow reserves budget changes for measured gains.

## Test tool swaps against the real repository

I adopted `oxlint` after it finished in 46 milliseconds on the November 21 evaluation. It now runs in CI and the pre-push hook. That same evaluation flagged 33 of 35 files with `oxfmt --check`. The repository had no formatter, so adopting it would have meant reformatting nearly every file.

I kept `astro check` because it catches type errors in `.astro` frontmatter. Both `tsc` and the native TypeScript preview, `tsgo`, miss those errors. The November 19 trial also found no gain from running `astro check` with Bun. I kept the decisions in `AGENTS.md`. The raw output from that trial was lost, so I have no timing figures for either candidate.

Splitting `verify-theme` and `verify-ramp-profile` into smaller parts produced median job times of 142 seconds against 151 seconds over five reruns each. The gap fell inside the run-to-run spread. I kept the existing suite boundaries.

## Fix the flaky check instead of widening timeouts

Run 97 on September 28 failed because `verify-workstation-video` waited nine seconds for a ten-second video to wrap at 5x playback. The software decoder fell behind on a busy runner. An earlier change raised the timeout to 30 seconds and dropped playback to 4x, leaving the test dependent on decoding a full loop.

The Range server lets the test seek to the final half-second. The check watches playback cross the seam and confirms the browser is still playing. The browser still has to play the transition a visitor sees, and the test can observe it without waiting through the whole clip.

Every accessibility rule, mobile viewport check, and link audit stayed in the job. The [Cloudflare build workflow note](/notes/cloudflare-build-workflow/) covers how these checks connect to publishing the site.
