# syntetikaproject.github.io

Personal portfolio website of Danar Triyudistira — audio-visual artist & creative technologist.

This site is hosted with **GitHub Pages**. Push to the `main` branch to deploy.

## Structure

```
syntetikaproject.github.io/
├── index.html          # Beranda / Profil
├── artwork.html        # Portofolio karya audio-visual
├── projects.html       # Tools & platform yang dikembangkan
├── lab.html            # Eksperimen, shader editor, catatan proses
├── contact.html        # Form kontak & informasi
├── blog/               # Blog berbasis GitHub Issues
│   ├── index.html
│   └── post.html
├── editor/             # Syntetika Shader Editor
├── css/                # Stylesheets
├── js/                 # JavaScript
├── images/             # Images & artwork thumbnails
└── assets/             # Downloadable files (CV/profile PDF)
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

## Contact Form

The contact form uses [Formspree](https://formspree.io). Replace `YOUR_FORM_ID` in `contact.html` with your actual form endpoint:

```html
<form action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
```

## License

MIT
