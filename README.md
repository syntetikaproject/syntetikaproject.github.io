# syntetikaproject.github.io

Single-page landing website for **Syntetika Engine** — a live audio-visual workspace for
Windows and macOS.

Live: https://syntetikaproject.github.io/

The site is static HTML/CSS/JavaScript, hosted on GitHub Pages. There is no build step.

## Structure

```
index.html          # Syntetika Engine landing page (hero, showcase, features,
                    # performance, download, about, footer)
404.html            # 404 page
projects.html       # redirect stub to /
artwork.html        # redirect stub to /
lab.html            # redirect stub to /
contact.html        # redirect stub to /
blog/               # redirect stubs to /
editor/             # Syntetika Shader Editor app (separate, unlinked)
css/engine.css      # landing page styles (scoped to html.engine-page)
css/style.css       # reset, skip link, focus styles, back-to-top
js/engine.js        # section nav, release log, journal carousel
js/engine-visual.js # generative Canvas 2D visuals (no libraries)
js/blog.js          # GitHub Issues fetch + safe Markdown renderer
css/blog.css        # post body typography used inside the journal modal
images/engine/      # app screenshot + favicon
robots.txt
sitemap.xml
```

## Run locally

No build step is required. Serve the folder with any static server, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`.

## About section

`#about` introduces Danar Triyudistira, Syntetika Performance and Syntetika Engine, with a performance photo
(`images/performance.jpg`), a link to Instagram `@synt.etika`, and a download link to
`assets/Danar Syntetika Profile.pdf`. Update the copy and the
Instagram URL in `index.html`.

## Journal (blog / documentation)

The `Journal` strip below the About profile links pulls the latest **open issues** from this
repository. No label is required to publish — labels are optional categories:

https://github.com/syntetikaproject/syntetikaproject.github.io/issues

- Every open issue becomes a post; closing it removes it from the journal.
- Each card shows its labels as category badges, plus the date, title and excerpt.
- The legacy `blog` label is treated as a system label and hidden from the badges.
- Clicking `Read` opens the full issue body in a sandboxed in-page reader rendered with the safe
  Markdown renderer in `js/blog.js`.
- Documentation can be published as a normal open issue, optionally with a `documentation`
  label for the badge. No HTML edit is needed.
- Posts are cached in `localStorage` for 2 minutes and the API request bypasses the HTTP cache.
  Use the refresh icon in the journal header to clear the cache and fetch immediately.
- If the GitHub API is unavailable the journal stays hidden.

## Update the screenshot

1. Replace `images/engine/syntetika-engine.png` with a new screenshot (16:9, 1920×1080 is ideal).
2. Keep the `width` and `height` attributes in `index.html` in sync with the real image size.

## Download links (always latest)

The buttons start at:

```
https://github.com/danartriyudistira/syntetika-engine/releases/latest
```

On page load, `js/engine.js` asks the GitHub Releases API for the newest stable release and
rewrites both buttons to the actual Windows `.exe` and macOS arm64 `.dmg` assets. It also
updates the version labels and file sizes. The result is cached in `sessionStorage` for 10
minutes.

If the API is unavailable or rate-limited, the buttons stay on the `releases/latest` page,
which always opens the newest release. No manual version bump is needed for the links.

The same API response powers the **release log** in the download section: the latest stable
release notes are rendered with a safe Markdown subset, together with the version, date and
links to previous stable releases. If the API is unavailable, the release log stays hidden and
the download buttons remain on the releases page.

The static labels in `index.html` are only the pre-hydration fallback; update them when you
want the no-JS state to match the current release. Never invent asset URLs.

## Generative visuals

The hero and performance sections use Canvas 2D (no Three.js or other libraries):

- `js/engine-visual.js` renders a waveform terrain and a flow field.
- Rendering pauses when a canvas is off-screen.
- `prefers-reduced-motion` gets a static frame instead of animation.

## Archived pages

The previous portfolio pages (artwork, lab, contact, blog) now redirect to `/`. Their full
content is preserved in Git history; use `git log -- <file>` and `git show <commit>:<file>` to
recover a page if needed.

## License

GPL-3.0 — see [LICENSE](LICENSE).
