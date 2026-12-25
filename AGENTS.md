# AGENTS.md — RONA Website

Guidelines for AI agents working on this repository.

## Project Overview

- Static **single-page** website hosted on **GitHub Pages**.
- Built with vanilla **HTML / CSS / JavaScript** — no build step.
- The site is the landing page for **RONA — Live VJ Mixer**, the open-source
  (GPL-3.0) live VJ application at `https://github.com/danartriyudistira/rona`.
- Visual identity: electric green (`#8cff32`) on near-black (`#050705`).
- Syntetika Engine is archived. The About section keeps exactly one archive link to
  its last stable release (v1.0.2); do not add more Engine links, copy or images.
- The former portfolio pages (artwork, lab, contact, blog) are redirect stubs to `/`.

## Site Structure

```
index.html          → RONA landing page (the whole site)
404.html            → 404 page
projects.html       → redirect stub to /
artwork.html        → redirect stub to /
lab.html            → redirect stub to /
contact.html        → redirect stub to /
blog/index.html     → redirect stub to /
blog/post.html      → redirect stub to /
editor/             → Syntetika Shader Editor app (unlinked, separate app — do not touch)
css/engine.css      → page styles (filename kept; do not rename classes)
js/engine.js        → section nav, RONA release fetch, release log, journal modal
js/engine-visual.js → generative Canvas 2D visuals (do not modify)
js/blog.js          → GitHub Issues fetch + safe Markdown renderer
images/rona/        → RONA screenshot + icon
```

## Conventions

### Language
- The landing page copy is in **English** (`<main lang="en">`).
- Meta description and some chrome may be in Indonesian.
- Code, comments, and commit messages may use English.

### Styling
- `css/engine.css` is the primary stylesheet, scoped to `html.engine-page`.
- Keep the `eng-*` class names, ids (`#engine`, `#showcase`, `#features`,
  `#performance`, `#download`, `#about`, `#journal`) and markup structure unchanged.
  Only content, links, metadata and images change.
- Dark theme only; no new libraries or build steps.

### Release data (RONA)
- `js/engine.js` calls
  `https://api.github.com/repos/danartriyudistira/rona/releases?per_page=8`
  and caches under `rona_releases_v1` in `sessionStorage` (10 minutes).
- RONA v0.1.0 is a pre-release: non-draft releases are considered, the newest
  stable release wins when present, otherwise the newest published pre-release is
  used. The `[data-release-badge]` shows `Early Alpha` for pre-releases and is
  hidden for stable releases.
- Windows asset: `.zip` (win64/x64 first), then `.exe`. macOS asset: `.dmg`
  (arm64), then `.zip` (arm64). Never pick `.sha256`.
- Static fallbacks must always point to
  `https://github.com/danartriyudistira/rona/releases/latest`.

### External Links
- Use `target="_blank" rel="noopener"` for external links.
- The only `syntetika-engine` link allowed on the page is the archive link in
  `#about`: `https://github.com/danartriyudistira/syntetika-engine/releases/tag/v1.0.2`.

## Common Tasks

### Update the landing page
Edit `index.html` (content, links, metadata only) and `js/engine.js` for release
logic. Do not restyle `css/engine.css` or `js/engine-visual.js`.

### Update the screenshot
Replace `images/rona/rona-screenshot.png` from the RONA repo
(`docs/assets/rona-screenshot.png`) and keep the `width`/`height` attributes in
`index.html` in sync.

### Publish a journal post
Create any open GitHub Issue in this repository. No label is required; labels are
optional category badges. Closing the issue removes it from the journal. The legacy
`blog` label is hidden from badges. The journal carousel and reader update
automatically (2-minute cache; the refresh button forces a fetch); do not hardcode
posts in `index.html`.

### Deploy
Push to `main`; GitHub Pages builds automatically.

## Notes

- Do not rename `editor/` subfolders without also updating relative paths in
  `editor/index.html`.
- Keep the site deployable as plain static files; no backend or build system.
- Never add analytics, telemetry or secrets.
