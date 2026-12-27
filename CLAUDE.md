# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Workflow

For every change request, always:
1. Create a new branch (e.g. `feature/description`, `fix/description`, `improve/description`)
2. Make the changes on that branch
3. Commit and push
4. Open a pull request to `main`

Never commit directly to `main`.

## Commands

```bash
npm run dev        # Start dev server at http://localhost:5173
npm run build      # Type-check + build to dist/
npm run lint       # Run ESLint
```

Deployment is handled automatically via GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main` — it builds and pushes to the `gh-pages` branch. Do not run `npm run deploy` manually.

## Architecture

Single-page React app (Vite + TypeScript) hosted on GitHub Pages at `/personal-website/`. The design is a calm, status-page inspired portfolio for an SRE.

**Pages and routing:** `src/lib/route.ts` maps the path to a page: `/` is the home page, `/blog/` the post list, `/blog/<slug>/` a post. `App.tsx` renders the matching page between `Header` and `Footer`. Use `homeLink(sectionId)` and `blogLink(slug)` for links so they work from any page; the Header uses `homeLink`, so its nav works from blog pages too.

**Section order on the home page (`App.tsx`):** Header → Hero → FeaturedWork → WorkExperience → Projects → BlogSection → About → Testimonials → Contact → Footer, with `BackToTop` as a floating overlay. Each component renders its own `<section id="...">`. `About` also holds the skills and education blocks (`#skills`, `#education`). The Header has five links and highlights sections by id; `SECTION_TO_NAV` maps `experience` to "Work" and `testimonials` to "About", and on blog pages "Blog" is highlighted.

**3D homelab (hero):** `HomelabHero.tsx` shows a 3D model of the homelab and plays two simulated incidents, "Cut the connection" and "Install an update". The scripts in `src/lib/incidents.ts` follow how the real outage logger works (see the Starlink post), so keep them in line with it. `useIncident` plays a script; the log and labels are plain HTML, so the simulation works without the 3D. `src/lib/homelabScene.ts` is plain Three.js, imported on demand so it never blocks the page: automatically on screens from 1024px, and only after a click on "View in 3D" on smaller screens, slow connections, or with reduced motion. Until then (or if WebGL fails) a still image shows. After changing how the scene looks, run `__homelabSnapshot()` in the dev server's console once per theme, save each `image` to `src/assets/images/homelab/`, and copy `labels` into `LABELS` in `HomelabHero.tsx`.

**Hero:** `CareerUptime.tsx` draws one bar per month since Feb 2021, labelled by employer underneath, from the `ROLES` array in that file (0-indexed months, `end: null` for the current role). The bars are one slider, so months can be picked with arrow keys, mouse or touch. Update it when roles change. `FeaturedWork.tsx` holds the AI alert triage bot write-up and its pilot results, with one mark per alert investigated. Its section carries the `dark` class so it stays dark in both themes, like the monitor in the hero.

**Theming (light/dark):** Colours are CSS variables (RGB channels) defined in `src/index.css` under `:root` (light) and `.dark`, exposed as Tailwind colours in `tailwind.config.js`: `bg`, `surface`, `ink`, `muted`, `line`, `accent`, `accent-ink` (text on accent), `ok`, `warn`, `down`. Always use these tokens, never raw hex, so both themes work. Light is the default; dark applies only when the visitor picks it. The inline script in `index.html` sets the `dark` class on `<html>` before paint from `localStorage.theme`, and `useTheme` (`src/hooks/useTheme.ts`) plus `ThemeToggle` handle switching.

**Shared styles:** `src/components/ui.ts` exports class strings: `container` (page width and gutters), `split` (narrow and wide column layout), `btnPrimary`, `btnSecondary`, `textLink`, `listClass`. Use `SectionHeading` for section titles and `Disclosure` for show/hide text.

**Typography:** Schibsted Grotesk (`font-sans`, everything) and Martian Mono (`font-mono`, only for dates and data), loaded from Google Fonts in `index.html`. The "Fallback" faces in `src/index.css` are system fonts scaled to the same width, so the page doesn't shift when the web fonts arrive; re-measure `size-adjust` if a font changes.

**Motion:** The hero carries the motion; sections do not animate in on scroll. All motion is disabled under `prefers-reduced-motion`.

**Projects (`src/components/Projects.tsx`):** The homelab leads and is written out in the JSX; the other projects are a static array at the top of the file. Screenshots are 1200x750 WebP files in `src/assets/images/projects/`.

**Recommendations (`src/components/Testimonials.tsx`):** Each has a short `excerpt`, copied word for word from its full `text`, which opens underneath. Never reword either.

**Blog:** Each post is a Markdown file in `src/content/blog/`; the file name is the URL slug. To add a post, create `src/content/blog/<slug>.md` starting with front matter:

```markdown
---
title: Post title
date: 2026-10-25
summary: One or two sentences, used in the post list and share previews.
---
```

All three fields are required (the build fails without them). Posts are loaded by `src/lib/posts.ts` (newest first), rendered with `marked`, and styled by `.post-body` in `src/index.css`. Images go in `public/blog/<slug>/` and are referenced as `/personal-website/blog/<slug>/<file>`; use WebP, and write raw `<figure>`/`<img>` HTML with `width`, `height`, `alt` and a `<figcaption>`. Inline SVG diagrams can use the theme-aware `dg-*` classes in `src/index.css`. The home page `BlogSection` shows the latest three posts. At build time the `blog-pages` plugin in `vite.config.ts` writes `dist/blog/index.html` and `dist/blog/<slug>/index.html` with each post's title, summary and URL in the meta tags, so links load directly on GitHub Pages, and writes `dist/sitemap.xml`; `src/lib/frontmatter.ts` is shared by the app and that plugin. Only publish facts the user has confirmed: no invented results, and no hostnames, local IPs or file paths from their setup.

**Contact form** uses EmailJS (`@emailjs/browser`). Service ID, template ID and public key come from `VITE_EMAILJS_*` env vars (local `.env`, GitHub Actions secrets in CI).

**Privacy:** Do not add a phone number or home location anywhere on the site, including meta tags.

**Public assets:** `public/resume/` for the resume PDF. `public/favicon.svg` adapts to light/dark. `public/og-image.png` is the social share image (1200x630: name, role and the homelab scene). `public/404.html` is a standalone page GitHub Pages serves for unknown paths; it's copied to `dist/` by a plugin in `vite.config.ts`, and it repeats the colour tokens from `src/index.css`, so update both if the palette changes.
