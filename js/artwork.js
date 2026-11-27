const ARTWORKS = [
    {
        id: 5,
        title: 'Syntetika: Living Skin at Hotel Tugu Malang',
        category: 'projection',
        year: '2024',
        thumbnail: 'images/artworks/syntetika-tugu-malang.jpg',
        thumb: 'images/artworks/thumbs/syntetika-tugu-malang-thumb.jpg',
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

let lastFocusedElement = null;

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function getGradient(index) {
    return GRADIENTS[index % GRADIENTS.length];
}

function getIcon(category) {
    return CATEGORY_ICONS[category] || 'fa-image';
}

function getCategoryLabel(category) {
    return CATEGORY_LABELS[category] || category;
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
        : ARTWORKS.filter((art) => art.category === filter);

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="artwork-empty">
                <i class="far fa-folder-open"></i>
                <p>Belum ada karya di kategori ini.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map((art, index) => {
        const title = escapeHtml(art.title);
        const description = escapeHtml(art.description || '');
        const source = art.thumb || art.thumbnail;
        const thumb = source
            ? `<img src="${escapeHtml(source)}" alt="${title}" loading="lazy" decoding="async">`
            : `<div class="artwork-placeholder" style="background: ${getGradient(index)};"><i class="fas ${getIcon(art.category)}"></i></div>`;

        const videoLink = art.video
            ? `<a href="${escapeHtml(art.video)}" target="_blank" rel="noopener" class="artwork-video"><i class="fab fa-youtube"></i> Tonton video</a>`
            : '';

        return `
            <article class="artwork-card" data-category="${escapeHtml(art.category)}">
                <button class="artwork-thumb" type="button" data-id="${art.id}" aria-label="Lihat detail: ${title}">
                    ${thumb}
                    <span class="artwork-thumb-overlay" aria-hidden="true"><i class="fas fa-expand"></i></span>
                </button>
                <div class="artwork-info">
                    <div class="artwork-meta">
                        <span>${escapeHtml(getCategoryLabel(art.category))}</span>
                        <span aria-hidden="true">•</span>
                        <span>${escapeHtml(art.year)}</span>
                    </div>
                    <h3><button class="artwork-title" type="button" data-id="${art.id}">${title}</button></h3>
                    <p>${description}</p>
                    ${videoLink}
                </div>
            </article>
        `;
    }).join('');

    if (window.syntetikaReveal) window.syntetikaReveal(grid);
}

function openLightbox(art, trigger) {
    const lightbox = document.getElementById('lightbox');
    const media = document.getElementById('lightbox-media');
    if (!lightbox || !media) return;

    lastFocusedElement = trigger || document.activeElement;

    document.getElementById('lightbox-title').textContent = art.title;
    document.getElementById('lightbox-desc').textContent = art.description || '';
    document.getElementById('lightbox-category').textContent = getCategoryLabel(art.category);
    document.getElementById('lightbox-year').textContent = art.year;

    const videoBtn = document.getElementById('lightbox-video');
    if (videoBtn) {
        if (art.video) {
            videoBtn.href = art.video;
            videoBtn.hidden = false;
            videoBtn.style.display = 'inline-flex';
        } else {
            videoBtn.hidden = true;
            videoBtn.style.display = 'none';
        }
    }

    if (art.thumbnail) {
        media.innerHTML = `<img src="${escapeHtml(art.thumbnail)}" alt="${escapeHtml(art.title)}" decoding="async">`;
    } else {
        const index = ARTWORKS.indexOf(art);
        media.innerHTML = `<div class="artwork-placeholder" style="background: ${getGradient(index)}; width:100%; height:100%;"><i class="fas ${getIcon(art.category)}"></i></div>`;
    }

    lightbox.inert = false;
    lightbox.classList.add('open');
    document.documentElement.classList.add('lightbox-open');

    const closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) {
        // The dialog fades in, so keep trying until it accepts focus.
        let attempts = 0;
        const focusClose = () => {
            closeBtn.focus({ preventScroll: true });
            if (document.activeElement !== closeBtn && attempts < 12) {
                attempts += 1;
                window.setTimeout(focusClose, 30);
            }
        };
        focusClose();
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || !lightbox.classList.contains('open')) return;

    lightbox.classList.remove('open');
    lightbox.inert = true;
    document.documentElement.classList.remove('lightbox-open');

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus({ preventScroll: true });
    }
    lastFocusedElement = null;
}

function initFilters() {
    const filterContainer = document.getElementById('artwork-filter');
    if (!filterContainer) return;

    const buttons = filterContainer.querySelectorAll('button[data-filter]');
    buttons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    });

    filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-filter]');
        if (!btn) return;

        buttons.forEach((item) => {
            item.classList.remove('active');
            item.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        renderArtworks(btn.dataset.filter);
    });
}

function initGridEvents() {
    const grid = document.getElementById('artwork-grid');
    if (!grid) return;

    grid.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-id]');
        if (!trigger || !grid.contains(trigger)) return;

        const art = ARTWORKS.find((item) => String(item.id) === trigger.dataset.id);
        if (art) openLightbox(art, trigger);
    });
}

function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;

        if (e.key === 'Escape') {
            closeLightbox();
            return;
        }

        // Keep keyboard focus inside the dialog.
        if (e.key === 'Tab') {
            const focusable = Array.from(
                lightbox.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
            ).filter((el) => el.offsetParent !== null);

            if (focusable.length === 0) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderArtworks();
    initFilters();
    initGridEvents();
    initLightbox();
});
