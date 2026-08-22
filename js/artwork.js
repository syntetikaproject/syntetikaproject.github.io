const ARTWORKS = [
    {
        id: 5,
        title: 'Syntetika: Living Skin at Hotel Tugu Malang',
        category: 'projection',
        year: '2024',
        thumbnail: 'images/artworks/syntetika-tugu-malang.jpg',
        video: 'https://www.youtube.com/watch?v=Pv8T5Wl8fRw',
        description: 'Proyek kolaborasi imersif bersama Erfansyah Anandata dan tim Holution, mengubah Hotel Tugu Malang menjadi "kulit yang hidup" melalui real-time video mapping, instalasi laser, dan pendaran cahaya yang merespons arsitektur kolonial hotel.'
    },
    // Ganti contoh di bawah ini dengan karya asli.
    //thumbnail boleh dikosongkan untuk menggunakan placeholder gradient.
    {
        id: 1,
        title: 'Generative Study #01',
        category: 'generative',
        year: '2025',
        thumbnail: '',
        description: 'Eksplorasi noise dan partikel untuk menghasilkan tekstur visual yang terus berubah.'
    },
    {
        id: 2,
        title: 'Live at Studio X',
        category: 'performance',
        year: '2024',
        thumbnail: '',
        description: 'Performa audio-visual eksperimental dengan synthesizer modular dan proyeksi real-time.'
    },
    {
        id: 3,
        title: 'Projection Mapping: Facade',
        category: 'projection',
        year: '2024',
        thumbnail: '',
        description: 'Uji coba projection mapping pada permukaan bangunan dengan deformasi geometris.'
    },
    {
        id: 4,
        title: 'Interactive Room',
        category: 'installation',
        year: '2023',
        thumbnail: '',
        description: 'Instalasi ruang yang merespons gerakan audiens melalui sensor dan visual generatif.'
    }
];

const CATEGORY_LABELS = {
    projection: 'Projection Mapping',
    generative: 'Generative Visual',
    performance: 'Live Performance',
    installation: 'Interactive Installation'
};

const CATEGORY_ICONS = {
    projection: 'fa-map',
    generative: 'fa-wave-square',
    performance: 'fa-music',
    installation: 'fa-hand-pointer'
};

const GRADIENTS = [
    'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    'linear-gradient(135deg, #1a1a2e, #0f3460, #16213e)',
    'linear-gradient(135deg, #240b36, #c31432)',
    'linear-gradient(135deg, #000428, #004e92)',
    'linear-gradient(135deg, #134e5e, #71b280)',
    'linear-gradient(135deg, #2c3e50, #4ca1af)'
];

function getGradient(index) {
    return GRADIENTS[index % GRADIENTS.length];
}

function getIcon(category) {
    return CATEGORY_ICONS[category] || 'fa-image';
}

function renderArtworks(filter = 'all') {
    const grid = document.getElementById('artwork-grid');
    if (!grid) return;

    if (ARTWORKS.length === 0) {
        grid.innerHTML = `
            <div class="artwork-empty">
                <i class="far fa-images"></i>
                <p>Karya sedang dikumpulkan. Kembali lagi nanti.</p>
            </div>
        `;
        return;
    }

    const filtered = filter === 'all'
        ? ARTWORKS
        : ARTWORKS.filter(a => a.category === filter);

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="artwork-empty">
                <i class="far fa-folder-open"></i>
                <p>Belum ada karya di kategori ini.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map((art, i) => {
        const thumb = art.thumbnail
            ? `<img src="${art.thumbnail}" alt="${art.title}" loading="lazy">`
            : `<div class="artwork-placeholder" style="background: ${getGradient(i)};"><i class="fas ${getIcon(art.category)}"></i></div>`;

        return `
            <article class="artwork-card" data-category="${art.category}" data-id="${art.id}">
                <div class="artwork-thumb">${thumb}</div>
                <div class="artwork-info">
                    <div class="artwork-meta">
                        <span>${CATEGORY_LABELS[art.category] || art.category}</span>
                        <span>•</span>
                        <span>${art.year}</span>
                    </div>
                    <h3>${art.title}</h3>
                    <p>${art.description || ''}</p>
                    ${art.video ? `<a href="${art.video}" target="_blank" rel="noopener" class="artwork-video"><i class="fab fa-youtube"></i> Tonton video</a>` : ''}
                </div>
            </article>
        `;
    }).join('');

    document.querySelectorAll('.artwork-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = Number(card.dataset.id);
            const art = ARTWORKS.find(a => a.id === id);
            if (art) openLightbox(art);
        });
    });
}

function openLightbox(art) {
    const lightbox = document.getElementById('lightbox');
    const media = document.getElementById('lightbox-media');
    document.getElementById('lightbox-title').textContent = art.title;
    document.getElementById('lightbox-desc').textContent = art.description || '';
    document.getElementById('lightbox-category').textContent = CATEGORY_LABELS[art.category] || art.category;
    document.getElementById('lightbox-year').textContent = art.year;

    const videoBtn = document.getElementById('lightbox-video');
    if (videoBtn) {
        if (art.video) {
            videoBtn.href = art.video;
            videoBtn.style.display = 'inline-flex';
        } else {
            videoBtn.style.display = 'none';
        }
    }

    if (art.thumbnail) {
        media.innerHTML = `<img src="${art.thumbnail}" alt="${art.title}">`;
    } else {
        const index = ARTWORKS.indexOf(art);
        media.innerHTML = `<div class="artwork-placeholder" style="background: ${getGradient(index)}; width:100%; height:100%;"><i class="fas ${getIcon(art.category)}"></i></div>`;
    }

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function initFilters() {
    const filterContainer = document.getElementById('artwork-filter');
    if (!filterContainer) return;

    filterContainer.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON') return;
        filterContainer.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        renderArtworks(e.target.dataset.filter);
    });
}

function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeLightbox();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderArtworks();
    initFilters();
    initLightbox();
});
