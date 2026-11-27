# syntetikaproject.github.io

Personal portfolio website of Danar Triyudistira — audio-visual artist & creative technologist.

This site is hosted with **GitHub Pages**. Push to the `main` branch to deploy.

## Structure

```
syntetikaproject.github.io/
├── index.html          # Beranda / Profil
├── artwork.html        # Portofolio karya audio-visual
├── projects.html       # Syntetika Engine landing page
├── lab.html            # Eksperimen, shader editor, catatan proses
├── contact.html        # Form kontak & informasi
├── blog/               # Blog berbasis GitHub Issues
│   ├── index.html
│   └── post.html
├── editor/             # Syntetika Shader Editor
├── css/                # Stylesheets (engine.css untuk halaman Engine)
├── js/                 # JavaScript (engine.js, engine-visual.js)
├── images/             # Images, artwork thumbnails, images/engine/
├── assets/             # Downloadable files (CV/profile PDF)
├── robots.txt
└── sitemap.xml
```

## Navigation

```
Beranda | Karya | Proyek | Lab | Kontak
```

## How to Add Artwork

1. Drop artwork thumbnail into `images/artworks/`.
2. Open `js/artwork.js`.
3. Add an entry to the `ARTWORKS` array:

```js
{
    id: 1,
    title: 'Judul Karya',
    category: 'generative', // projection | generative | performance | installation
    year: '2025',
    thumbnail: 'images/artworks/nama-file.jpg',
    description: 'Deskripsi singkat karya.'
}
```

## How to Write a Blog Post

Create a new GitHub Issue in this repository with the label `blog`. The blog feed will automatically pull it.

## Syntetika Engine Page (`projects.html`)

`projects.html` is the product landing page for
[Syntetika Engine](https://github.com/danartriyudistira/syntetika-engine), a separate
audio-visual application. The page is part of this static site and does not modify the app.

Files:

```
projects.html              # Landing page markup
css/engine.css             # Scoped styles (html.engine-page)
js/engine.js               # Section nav, reveal animations
js/engine-visual.js        # Generative Canvas 2D visuals (no libraries)
images/engine/             # Screenshot + favicon
```

### Update the app screenshot

1. Replace `images/engine/syntetika-engine.png` with a new screenshot (16:9, 1920×1080 is ideal).
2. Keep the `width`/`height` attributes in `projects.html` in sync with the real image size.

### Update download links

The buttons point to verified assets of the current release:

```
https://github.com/danartriyudistira/syntetika-engine/releases/download/v1.0.0/Syntetika-Engine-Setup-1.0.0-x64.exe
https://github.com/danartriyudistira/syntetika-engine/releases/download/v1.0.0/Syntetika-Engine-1.0.0-arm64.dmg
```

When a new version ships, update the tag (`v1.0.0`), file names, sizes, version text, and
release-notes links in `projects.html`. Do not invent asset URLs — check the release page first:

https://github.com/danartriyudistira/syntetika-engine/releases

### Typography and palette

The Engine page loads Space Grotesk, Inter, and IBM Plex Mono from Google Fonts and uses its own
electric-green palette scoped to `html.engine-page`. The rest of the site keeps the cyan/purple theme.

## Contact Form

The contact form uses [FormSubmit](https://formsubmit.co) to send messages directly to:

```
Danartriyudistira@gmail.com
```

No backend or signup is required. The form action is already configured in `contact.html`:

```html
<form action="https://formsubmit.co/Danartriyudistira@gmail.com" method="POST">
```

## License

GPL-3.0 — see [LICENSE](LICENSE).

## Local Preview

No build step is required. Serve the folder with any static server, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`.
