# syntetikaproject.github.io

Single-page landing website for **RONA — Live VJ Mixer**, an open-source (GPL-3.0)
live VJ application for Windows and macOS.

Live: https://syntetikaproject.github.io/

The site is static HTML/CSS/JavaScript, hosted on GitHub Pages. There is no build step.

Product repository: https://github.com/danartriyudistira/rona (branch `main`)
Documentation: https://github.com/danartriyudistira/rona/tree/main/docs
Releases: https://github.com/danartriyudistira/rona/releases

## Structure

```
index.html          # RONA landing page (hero, showcase, features, performance,
                    # download, about, journal, footer)
404.html            # 404 page
projects.html       # redirect stub to /
artwork.html        # redirect stub to /
lab.html            # redirect stub to /
contact.html        # redirect stub to /
blog/               # redirect stubs to /
editor/             # Syntetika Shader Editor app (separate, unlinked — do not touch)
css/engine.css      # landing page styles (scoped to html.engine-page)
css/style.css       # reset, skip link, focus styles, back-to-top
css/blog.css        # post body typography used inside the journal modal
js/engine.js        # section nav, RONA release fetch + release log, journal modal
js/engine-visual.js # generative Canvas 2D visuals (kept unchanged)
js/blog.js          # GitHub Issues fetch + safe Markdown renderer
js/script.js        # legacy helpers
images/rona/        # RONA screenshot + favicon
images/performance.jpg
assets/Danar Syntetika Profile.pdf
robots.txt
sitemap.xml
```

## Run locally

No build step is required. Serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Download links (API + fallback)

Both download buttons start at:

```
https://github.com/danartriyudistira/rona/releases/latest
```

On load, `js/engine.js` requests
`https://api.github.com/repos/danartriyudistira/rona/releases?per_page=8` and:

- ignores drafts;
- prefers the newest stable release (`prerelease: false`);
- if no stable release exists yet, falls back to the newest published pre-release
  (RONA v0.1.0 is currently **Early Alpha / pre-release**);
- rewrites the `[data-download="windows"]` and `[data-download="macos"]` links, the
  `[data-engine-version]` and `[data-engine-size]` text, and the `[data-release]`
  panel (version, date, notes, full-notes link, previous releases);
- shows the `[data-release-badge]` text (`Early Alpha`) while the latest release is a
  pre-release, and hides the badge once a stable release exists;
- picks the Windows release asset as `.zip` (`win64`/`windows`/`x64`/`amd64`), then
  any `.zip`, then `.exe`; the macOS asset as `.dmg` (`arm64`/`aarch64`/`apple`),
  then any `.dmg`, then macOS `.zip`. `.sha256` files are never selected.

The response is cached in `sessionStorage` under `rona_releases_v1` for 10 minutes.

If the API is unavailable or rate-limited, the page keeps the static fallback links
to `releases/latest`, the release panel stays hidden, and the static version/size
text remains. Never hardcode a guessed asset URL.

## Update the screenshot

1. Copy `docs/assets/rona-screenshot.png` from the RONA repository to
   `images/rona/rona-screenshot.png`.
2. Keep the `width` and `height` attributes in `index.html` in sync with the real
   image size (currently 1917 × 1079).

The favicon is `images/rona/icon.png` (RONA branding from the RONA repository).

## About, archive and credits

- `#about` keeps the Danar Triyudistira / Syntetika narrative and adds the archive
  note for Syntetika Engine (2026) with a single link to its last stable release
  v1.0.2: https://github.com/danartriyudistira/syntetika-engine/releases/tag/v1.0.2
- That archive link in the About section is the only `syntetika-engine` link on the
  main page. Do not add more Engine links or claims.
- Footer credits: RONA GPL-3.0, bundled/compiled third-party components
  (OBS Studio, Qt 6, FFmpeg, Chromium Embedded Framework / obs-browser, Bungee,
  Eigen, PFFFT, Spout2, Syphon — see
  https://github.com/danartriyudistira/rona/blob/main/THIRD_PARTY_NOTICES.md), and
  808 drum samples from Syntetika Engine via Bespoke Synth (GPL-3.0).

## Journal (blog / documentation)

The `Journal` strip below the About profile links pulls the latest **open issues**
from this repository. No label is required to publish — labels are optional
categories:

https://github.com/syntetikaproject/syntetikaproject.github.io/issues

- Every open issue becomes a post; closing it removes it from the journal.
- Each card shows its labels as category badges, plus the date, title and excerpt.
- The legacy `blog` label is treated as a system label and hidden from the badges.
- Clicking `Read` opens the full issue body in an in-page reader rendered with the
  safe Markdown renderer in `js/blog.js`.
- Documentation can be published as a normal open issue, optionally with a
  `documentation` label for the badge. No HTML edit is needed.
- Posts are cached in `localStorage` for 2 minutes and the API request bypasses the
  HTTP cache. Use the refresh icon in the journal header to clear the cache and
  fetch immediately.
- If the GitHub API is unavailable the journal stays hidden.

## License

GPL-3.0 — see [LICENSE](LICENSE).
