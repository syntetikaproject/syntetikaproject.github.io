# AGENTS.md — Syntetika Project

Guidelines for AI agents working on this repository.

## Project Overview

- Static website hosted on **GitHub Pages**.
- Built with vanilla **HTML / CSS / JavaScript**.
- Uses **Three.js** for the hero background on the homepage.
- Blog is powered by **GitHub Issues** with the label `blog`.
- Contact form uses **Formspree**.

## Site Structure

```
index.html        → Beranda / Profil
artwork.html      → Portofolio karya
projects.html     → Syntetika Engine landing page
lab.html          → Eksperimen & catatan proses
contact.html      → Form kontak
blog/             → Blog
editor/           → Shader Editor app
```

## Conventions

### Language
- Website content is in **Indonesian**.
- Code, comments, and commit messages may use English.

### Styling
- Use `css/style.css` for shared components.
- Add page-specific styles in separate files: `css/artwork.css`, `css/lab.css`, `css/contact.css`, `css/engine.css`, etc.
- CSS variables are defined in `:root` in `css/style.css`.
- Accent colors: cyan (`#00e5ff`) and purple (`#7c4dff`).
- Dark theme; avoid introducing light-mode-only styles without explicit request.

### Navigation
- Keep the 5-item flat navigation consistent on every page:
  `Beranda | Karya | Proyek | Lab | Kontak`.
- Use `.active` class on the current page link.
- The logo includes a dot span: `Syntetika<span class="dot">.</span>`.

### Assets
- Artwork thumbnails go in `images/artworks/`.
- Downloadable PDF profile goes in `assets/`.
- Shader editor assets live in `editor/assets/` and `editor/shadereditor/`.

### External Links
- Use `target="_blank" rel="noopener"` for external links.
- Include `aria-label` on social icon links.

### Contact Form
- Form action points to a FormSubmit endpoint that sends email to `Danartriyudistira@gmail.com`.
- Do not intercept the form with JavaScript unless the endpoint is missing or explicitly requested.

## Common Tasks

### Add a new artwork
Edit `js/artwork.js` and add an object to `ARTWORKS`.

### Add a blog post
Create a GitHub Issue with the label `blog`.

### Update the Syntetika Engine page
Edit `projects.html`, `css/engine.css`, `js/engine.js`, and `js/engine-visual.js`.
Download links point to the `syntetika-engine` GitHub Releases assets.
Update `images/engine/syntetika-engine.png` when the app UI changes.

### Deploy
Push to `main` branch on GitHub Pages.

## Notes

- Do not rename `editor/` subfolders without also updating relative paths in `editor/index.html`.
- Keep the Three.js background performant; reduce particle count on mobile.
