---
name: Dave Bettner
updated: 2026-12-07
implementation: src/styles/theme.css, src/styles/profile.css, src/styles/workstation.css, src/styles/notes.css
stack: Astro, native HTML and CSS
---

# Dave Bettner design system

The white editorial profile is authoritative. `Profile.astro`, the workstation hero, studio-framed product previews, and writing layouts supply the site's core primitives.

The homepage has four focused sections: Hero, Selected work, Writing, and Tools and walkthroughs. Main navigation has five links: Projects, Writing, AI Workflows, Experience, and About, with Email Dave in `.header-tools` and Résumé in the footer and `/experience/`.

Selected work leads with Homebase in a featured row (`0.78fr` copy / `1.22fr` preview), followed by Krowbar, Passal, Leasekite, and Lockfield in a uniform 2x2 desktop grid (`1fr` on phones). Every product preview uses 2x Retina WebP captures (`2560x1600` desktop, `780x1000` mobile) mounted in a neutral mat frame (`10px` padding, `#f4f6f8` background, subtle border and soft shadow, `16 / 10` inner frame on desktop and `39 / 50` on mobile). Homebase stays marked private with fictional work, Krowbar keeps its fictional-engagement demo disclosure, and Leasekite retains its work-in-progress status.

Writing collects original build notes and guides cross-posted from Lockfield in one newest-first stream mirrored 1:1 in `/rss.xml`. Cross-posted articles emit `<link rel="canonical">` pointing to `lockfield.co`, set `isBasedOn` in `BlogPosting`, and display an attribution note under article metadata. Articles use a 760px reading column with clean styling for prose, tables, code blocks, and bordered blockquotes.

## Colors

| Role | Token | Value |
| --- | --- | --- |
| Page | `--page` | `#FFFFFF` |
| Secondary / raised surface | `--surface`, `--surface-raised` | `#F8F9FB`, `#F4F6F8` |
| Text and action | `--text`, `--accent` | `#181B20` |
| Secondary text | `--secondary` | `#555B66` |
| Decorative divider | `--border` | `#E3E6EB` |
| Action text | `--accent-contrast` | `#FFFFFF` |
| Pointer hover | `--accent-hover` | `#33373E` |

The site stays light-only regardless of OS preference. Focus uses a 3px ink outline with 3px offset.

## Typography and layout

Self-hosted Manrope is the UI and editorial face, paired with a system monospace stack (`--font-mono`) for code in writing pages. Body is `16px/1.7`; selected-work copy is `15px/1.68`; writing prose is `17px/1.82` on desktop and `16px/1.8` on phones. The main column is `1120px` with `32px` desktop gutters and `16px` mobile gutters. The workstation scene remains `360px` maximum on desktop and `260px` on phones.

## Motion and states

`--duration-ui` is `180ms` and `--ease-out` is `cubic-bezier(.23, 1, .32, 1)`. Preview cards lift `2px` on fine-pointer hover; buttons scale to `.97` on press. `prefers-reduced-motion: reduce` disables transitions, smooth scrolling, and transforms while keeping the workstation loop behavior separate.

## Do's and Don'ts

Keep plain headings, restrained photography, honest scope disclosures, and content-led sections. Avoid eyebrows, decorative status pills, Unicode arrows, one-sided accent bars, em dashes in UI prose, and dark-mode switches.

## Verification

Run `npm run lint`, `npm run build`, `node --test scripts/ramp-profile.test.mjs`, and the browser verification suite across `1440`, `768`, `390`, and `320`px viewports.
