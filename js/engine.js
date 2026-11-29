/* =========================================================
   Syntetika Engine — page interactions
   ========================================================= */

(function () {
    'use strict';

    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const RELEASE_API = 'https://api.github.com/repos/danartriyudistira/syntetika-engine/releases/latest';
    const RELEASE_CACHE_KEY = 'syntetika_engine_release';
    const RELEASE_TTL = 10 * 60 * 1000;

    document.addEventListener('DOMContentLoaded', () => {
        initReveal();
        initSubnav();
        initYear();
        initLatestRelease();
    });

    function initReveal() {
        if (REDUCED || !('IntersectionObserver' in window)) return;

        const elements = Array.from(document.querySelectorAll('[data-reveal]'));
        if (!elements.length) return;

        const groups = new Map();
        elements.forEach((el) => {
            const key = el.parentElement || document.body;
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(el);
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -60px 0px'
        });

        groups.forEach((list) => {
            list.forEach((el, index) => {
                el.classList.add('eng-reveal');
                el.style.setProperty('--eng-delay', `${Math.min(index, 5) * 70}ms`);
                observer.observe(el);
            });
        });
    }

    function initSubnav() {
        const subnav = document.querySelector('.eng-subnav');
        if (!subnav) return;

        const links = Array.from(subnav.querySelectorAll('.eng-subnav-links a[href^="#"]'));
        if (!links.length) return;

        // The showcase belongs to the "engine" chapter of the page.
        const chapters = [
            { id: 'engine', el: document.getElementById('engine') },
            { id: 'engine', el: document.getElementById('showcase') },
            { id: 'features', el: document.getElementById('features') },
            { id: 'performance', el: document.getElementById('performance') },
            { id: 'download', el: document.getElementById('download') },
            { id: 'about', el: document.getElementById('about') }
        ].filter((chapter) => chapter.el);

        let ticking = false;

        function update() {
            subnav.classList.toggle('is-stuck', window.scrollY > 6);

            const marker = window.scrollY + 180;
            let activeId = chapters.length ? chapters[0].id : '';

            chapters.forEach((chapter) => {
                if (chapter.el.offsetTop <= marker) activeId = chapter.id;
            });

            links.forEach((link) => {
                const isActive = link.getAttribute('href') === `#${activeId}`;
                link.classList.toggle('active', isActive);
                if (isActive) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });

            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }, { passive: true });

        window.addEventListener('resize', update);
        update();
    }

    function initLatestRelease() {
        const windowsLinks = document.querySelectorAll('[data-download="windows"]');
        const macLinks = document.querySelectorAll('[data-download="macos"]');
        if (!windowsLinks.length && !macLinks.length) return;

        fetchLatestRelease().then((release) => {
            if (!release) return;

            if (release.version) {
                document.querySelectorAll('[data-engine-version]').forEach((el) => {
                    el.textContent = release.version;
                });
            }

            applyAsset(windowsLinks, release.windows, 'windows');
            applyAsset(macLinks, release.macos, 'macos');
        });
    }

    async function fetchLatestRelease() {
        const cached = readReleaseCache();
        if (cached) return cached;

        const controller = 'AbortController' in window ? new AbortController() : null;
        const timer = controller ? window.setTimeout(() => controller.abort(), 8000) : null;

        try {
            const res = await fetch(RELEASE_API, {
                headers: { Accept: 'application/vnd.github.v3+json' },
                credentials: 'omit',
                signal: controller ? controller.signal : undefined
            });
            if (!res.ok) return null;

            const release = await res.json();
            const assets = Array.isArray(release.assets) ? release.assets : [];
            const data = {
                version: String(release.tag_name || '').replace(/^v/i, ''),
                windows: pickAsset(assets, 'windows'),
                macos: pickAsset(assets, 'macos')
            };

            writeReleaseCache(data);
            return data;
        } catch (err) {
            // Keep the release-page fallback links when the API is unreachable.
            return null;
        } finally {
            if (timer) window.clearTimeout(timer);
        }
    }

    function pickAsset(assets, platform) {
        const candidates = assets.filter((asset) =>
            asset &&
            typeof asset.browser_download_url === 'string' &&
            /^https:\/\/github\.com\//.test(asset.browser_download_url)
        );

        let asset = null;

        if (platform === 'windows') {
            asset = candidates.find((a) => /\.exe$/i.test(a.name) && /x64|amd64/i.test(a.name))
                || candidates.find((a) => /\.exe$/i.test(a.name) && /setup/i.test(a.name))
                || candidates.find((a) => /\.exe$/i.test(a.name));
        } else {
            asset = candidates.find((a) => /\.dmg$/i.test(a.name) && /arm64|aarch64/i.test(a.name))
                || candidates.find((a) => /\.dmg$/i.test(a.name));
        }

        if (!asset) return null;
        return { url: asset.browser_download_url, size: asset.size };
    }

    function applyAsset(links, asset, platform) {
        if (!asset || !asset.url) return;

        links.forEach((link) => {
            link.href = asset.url;
        });

        if (asset.size) {
            const size = `${Math.round(asset.size / (1024 * 1024))} MB`;
            document.querySelectorAll(`[data-engine-size="${platform}"]`).forEach((el) => {
                el.textContent = size;
            });
        }
    }

    function readReleaseCache() {
        try {
            const raw = window.sessionStorage.getItem(RELEASE_CACHE_KEY);
            if (!raw) return null;
            const cache = JSON.parse(raw);
            if (!cache || Date.now() - cache.t > RELEASE_TTL) return null;
            return cache.d;
        } catch (err) {
            return null;
        }
    }

    function writeReleaseCache(data) {
        try {
            window.sessionStorage.setItem(RELEASE_CACHE_KEY, JSON.stringify({ d: data, t: Date.now() }));
        } catch (err) {
            /* Storage can be unavailable; the request still works. */
        }
    }

    function initYear() {
        const year = document.querySelector('[data-current-year]');
        if (year) year.textContent = String(new Date().getFullYear());
    }
})();
