# AGENTS.md — Syntetika Engine Website

Guidelines for AI agents working on this repository.

## Project Overview

- Static **single-page** website hosted on **GitHub Pages**.
- Built with vanilla **HTML / CSS / JavaScript** — no build step.
- The site is the landing page for **Syntetika Engine**, the audio-visual application at
  `https://github.com/danartriyudistira/syntetika-engine`.
- The visual identity is electric green (`#8cff32`) on near-black (`#050705`).
- The former portfolio pages (artwork, lab, contact, blog) are archived as redirect stubs to `/`.

## Site Structure

```
index.html          → Syntetika Engine landing page (the whole site)
404.html            → 404 page
projects.html       → redirect stub to /
artwork.html        → redirect stub to /
lab.html            → redirect stub to /
contact.html        → redirect stub to /
blog/index.html     → redirect stub to /
blog/post.html      → redirect stub to /
editor/             → Syntetika Shader Editor app (unlinked, separate app)
css/engine.css      → page styles
js/engine.js        → section nav, reveal animations
js/engine-visual.js → generative Canvas 2D visuals
images/engine/      → screenshot + favicon
```

## Conventions

### Language
- The landing page copy is in **English** (`<main lang="en">`).
- Site chrome and legal notes may be in Indonesian.
- Code, comments, and commit messages may use English.

### Styling
- `css/engine.css` is the primary stylesheet; it is scoped to `html.engine-page`.
- `css/style.css` only supplies the reset, skip link, focus styles, and back-to-top.
- Palette variables live in `html.engine-page` (`--e-*`).
- Dark theme only.

### Navigation
- The in-page product nav is `ENGINE | FEATURES | PERFORMANCE | DOWNLOAD | ABOUT` in `.eng-subnav`.
- Keep the active indicator and the sticky offset in sync if the nav height changes.
- Do not add links back to the archived portfolio pages unless explicitly requested.

### Generative visuals
- Both canvases are Canvas 2D, no libraries.
- Pause rendering when off-screen; draw a static frame when `prefers-reduced-motion` is set.
- Adapt particle/line counts for narrow screens.

### External Links
- Use `target="_blank" rel="noopener"` for external links.
- Download buttons use the `syntetika-engine` `releases/latest` page as a fallback and are
  upgraded to the latest stable release assets by `js/engine.js` (GitHub API).
- The release log in the download section is generated from the same API response. Its
  Markdown renderer escapes all text and only allows `https://` links/images.

## Common Tasks

### Update the landing page
Edit `index.html`, `css/engine.css`, `js/engine.js`, and `js/engine-visual.js`.
Download links and version numbers live in `index.html`.

### Publish a journal post
Create any open GitHub Issue in this repository. No label is required; labels are optional
category badges. Closing the issue removes it from the journal. The legacy `blog` label is
hidden from badges. The journal carousel and reader update automatically (2-minute cache; the
refresh button forces a fetch); do not hardcode posts in `index.html`.

### Update the screenshot
Replace `images/engine/syntetika-engine.png` and keep the `width`/`height` attributes in sync.

### Restore an archived page
The previous pages still exist in Git history before the "single-page" commit.
Use `git log -- <file>` and `git show <commit>:<file>` to recover the content.

### Deploy
Push to `main`; GitHub Pages builds automatically.

## Notes

- Do not rename `editor/` subfolders without also updating relative paths in `editor/index.html`.
- Keep the site deployable as plain static files; no backend or build system.
