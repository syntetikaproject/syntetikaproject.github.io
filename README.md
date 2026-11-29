# syntetikaproject.github.io

Single-page landing website for **Syntetika Engine** — a live audio-visual workspace for
Windows and macOS.

Live: https://syntetikaproject.github.io/

The site is static HTML/CSS/JavaScript, hosted on GitHub Pages. There is no build step.

## Structure

```
index.html          # Syntetika Engine landing page (hero, showcase, features,
                    # performance, about, download, footer)
404.html            # 404 page
projects.html       # redirect stub to /
artwork.html        # redirect stub to /
lab.html            # redirect stub to /
contact.html        # redirect stub to /
blog/               # redirect stubs to /
editor/             # Syntetika Shader Editor app (separate, unlinked)
css/engine.css      # landing page styles (scoped to html.engine-page)
css/style.css       # reset, skip link, focus styles, back-to-top
js/engine.js        # section nav, active state, reveal animations
js/engine-visual.js # generative Canvas 2D visuals (no libraries)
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

`#about` introduces Danartri and the Syntetika project, with a performance photo
(`images/performance.jpg`) and a link to Instagram `@synt.etika`. Update the copy and the
Instagram URL in `index.html`.

## Update the screenshot

1. Replace `images/engine/syntetika-engine.png` with a new screenshot (16:9, 1920×1080 is ideal).
2. Keep the `width` and `height` attributes in `index.html` in sync with the real image size.

## Update download links

The buttons point to verified assets of the current release:

```
https://github.com/danartriyudistira/syntetika-engine/releases/download/v1.0.0/Syntetika-Engine-Setup-1.0.0-x64.exe
https://github.com/danartriyudistira/syntetika-engine/releases/download/v1.0.0/Syntetika-Engine-1.0.0-arm64.dmg
```

When a new version ships, update the tag (`v1.0.0`), file names, sizes, version text, and
release-notes links in `index.html`. Never invent asset URLs — check the release page first:

https://github.com/danartriyudistira/syntetika-engine/releases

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
