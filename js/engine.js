/* =========================================================
   RONA — page interactions
   ========================================================= */

(function () {
    'use strict';

    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const RELEASE_API = 'https://api.github.com/repos/danartriyudistira/rona/releases?per_page=8';
    const RELEASE_CACHE_KEY = 'rona_releases_v1';
    const RELEASE_TTL = 10 * 60 * 1000;

    document.addEventListener('DOMContentLoaded', () => {
        initReveal();
        initSubnav();
        initYear();
        initLatestRelease();
        initJournal();
        initPostModal();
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

    /* =====================================================
       Latest release: download assets + release log
       ===================================================== */

    function initLatestRelease() {
        const windowsLinks = document.querySelectorAll('[data-download="windows"]');
        const macLinks = document.querySelectorAll('[data-download="macos"]');
        const panel = document.querySelector('[data-release]');
        if (!windowsLinks.length && !macLinks.length && !panel) return;

        fetchReleases().then((data) => {
            if (!data || !data.latest) return;
            const release = data.latest;

            if (release.version) {
                document.querySelectorAll('[data-engine-version]').forEach((el) => {
                    el.textContent = release.version;
                });
            }

            applyAsset(windowsLinks, release.windows, 'windows');
            applyAsset(macLinks, release.macos, 'macos');
            updateReleaseBadges(release.prerelease);
            renderRelease(release, data.history || []);
        });
    }

    async function fetchReleases() {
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

            const releases = await res.json();
            if (!Array.isArray(releases)) return null;

            // /releases also contains drafts. RONA v0.1.0 is a pre-release, so
            // prefer the newest stable release and fall back to the newest
            // published pre-release when no stable release exists yet.
            const published = releases.filter((release) => release && !release.draft);
            if (!published.length) return null;

            const stable = published.filter((release) => !release.prerelease);
            const latest = stable[0] || published[0];

            const data = {
                latest: normalizeRelease(latest),
                history: published
                    .filter((release) => release !== latest)
                    .slice(0, 3)
                    .map((release) => ({
                        version: versionOf(release),
                        url: release.html_url,
                        publishedAt: release.published_at || release.created_at || ''
                    }))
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

    function versionOf(release) {
        return String(release.tag_name || '').replace(/^v/i, '');
    }

    function normalizeRelease(release) {
        const assets = Array.isArray(release.assets) ? release.assets : [];
        return {
            version: versionOf(release),
            name: release.name || '',
            body: release.body || '',
            url: release.html_url || 'https://github.com/danartriyudistira/rona/releases',
            publishedAt: release.published_at || release.created_at || '',
            prerelease: release.prerelease === true,
            windows: pickAsset(assets, 'windows'),
            macos: pickAsset(assets, 'macos')
        };
    }

    function pickAsset(assets, platform) {
        const candidates = assets.filter((asset) =>
            asset &&
            typeof asset.name === 'string' &&
            !/\.sha256$/i.test(asset.name) &&
            typeof asset.browser_download_url === 'string' &&
            /^https:\/\/github\.com\//.test(asset.browser_download_url)
        );

        let asset = null;

        if (platform === 'windows') {
            asset = candidates.find((a) => /\.zip$/i.test(a.name) && /win64|windows|x64|amd64/i.test(a.name))
                || candidates.find((a) => /\.zip$/i.test(a.name))
                || candidates.find((a) => /\.exe$/i.test(a.name) && /x64|amd64|setup/i.test(a.name))
                || candidates.find((a) => /\.exe$/i.test(a.name));
        } else {
            asset = candidates.find((a) => /\.dmg$/i.test(a.name) && /arm64|aarch64|apple/i.test(a.name))
                || candidates.find((a) => /\.dmg$/i.test(a.name))
                || candidates.find((a) => /\.zip$/i.test(a.name) && /arm64|aarch64|apple/i.test(a.name));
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

    function renderRelease(release, history) {
        const panel = document.querySelector('[data-release]');
        if (!panel) return;

        const body = panel.querySelector('[data-release-body]');
        if (!body) return;

        const html = renderReleaseNotes(release.body);
        if (!html) return;

        const versionEl = panel.querySelector('[data-release-version]');
        if (versionEl) versionEl.textContent = release.version;

        const dateEl = panel.querySelector('[data-release-date]');
        if (dateEl) {
            dateEl.textContent = formatReleaseDate(release.publishedAt) + (release.prerelease ? ' · EARLY ALPHA' : '');
        }

        const linkEl = panel.querySelector('[data-release-link]');
        if (linkEl && /^https:\/\//.test(release.url)) linkEl.href = release.url;

        body.innerHTML = html;

        const historyWrap = panel.querySelector('[data-release-history]');
        const historyList = panel.querySelector('[data-release-history-list]');
        if (historyWrap && historyList && history.length) {
            historyList.innerHTML = history.map((item) => `
                <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener">
                    ${escapeHtml(item.version)}
                    <span>${escapeHtml(formatReleaseDate(item.publishedAt))}</span>
                </a>
            `).join('');
            historyWrap.hidden = false;
        }

        panel.hidden = false;
    }

    function updateReleaseBadges(isPrerelease) {
        document.querySelectorAll('[data-release-badge]').forEach((badge) => {
            if (isPrerelease) {
                badge.hidden = false;
                badge.textContent = 'Early Alpha';
                return;
            }

            badge.hidden = true;

            // Remove the " — " separator so a hidden badge leaves no trailing dash.
            const parent = badge.parentElement;
            if (!parent) return;
            Array.from(parent.childNodes).forEach((node) => {
                if (node.nodeType === 3 && node.textContent.includes('—')) {
                    node.textContent = node.textContent.replace(/\s*—\s*/, ' ');
                }
            });
        });
    }

    function renderReleaseNotes(markdown) {
        const source = String(markdown || '')
            .replace(/\r\n?/g, '\n')
            // The H1 repeats the release title we already show above.
            .replace(/^\s*#\s+.*(?:\n+|$)/, '');

        const lines = source.split('\n');
        const out = [];
        let list = null;
        let paragraph = [];

        const flushParagraph = () => {
            if (!paragraph.length) return;
            out.push(`<p>${inlineRelease(paragraph.join(' '))}</p>`);
            paragraph = [];
        };

        const flushList = () => {
            if (!list) return;
            out.push(`<ul>${list.join('')}</ul>`);
            list = null;
        };

        let i = 0;
        while (i < lines.length) {
            const line = lines[i];

            if (!line.trim()) {
                flushParagraph();
                flushList();
                i++;
                continue;
            }

            if (/^\s*>\s?/.test(line)) {
                flushParagraph();
                flushList();
                const quote = [];
                while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
                    quote.push(lines[i].replace(/^\s*>\s?/, ''));
                    i++;
                }
                out.push(`<blockquote><p>${inlineRelease(quote.join(' '))}</p></blockquote>`);
                continue;
            }

            const heading = line.match(/^\s*#{2,4}\s+(.+)$/);
            if (heading) {
                flushParagraph();
                flushList();
                out.push(`<h3>${inlineRelease(heading[1])}</h3>`);
                i++;
                continue;
            }

            if (/^\s*(?:-{3,}|\*{3,})\s*$/.test(line)) {
                flushParagraph();
                flushList();
                out.push('<hr>');
                i++;
                continue;
            }

            const bullet = line.match(/^\s*[-*+]\s+(.+)$/);
            if (bullet) {
                flushParagraph();
                if (!list) list = [];
                list.push(`<li>${inlineRelease(bullet[1])}</li>`);
                i++;
                continue;
            }

            // A wrapped bullet line is folded into the previous item.
            if (list && /^\s{2,}\S/.test(line)) {
                const index = list.length - 1;
                list[index] = list[index].replace(/<\/li>$/, ` ${inlineRelease(line.trim())}</li>`);
                i++;
                continue;
            }

            flushList();
            paragraph.push(line.trim());
            i++;
        }

        flushParagraph();
        flushList();
        return out.join('');
    }

    function inlineRelease(text) {
        const codes = [];
        const links = [];

        let out = escapeHtml(text);

        out = out.replace(/`([^`\n]+)`/g, (match, code) => {
            codes.push(`<code>${code}</code>`);
            return `\u0001${codes.length - 1}\u0001`;
        });

        out = out.replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g, (match, alt, src) =>
            `<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`
        );

        out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (match, label, href) => {
            links.push(`<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`);
            return `\u0002${links.length - 1}\u0002`;
        });

        out = out
            .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
            .replace(/__([^_\n]+)__/g, '<strong>$1</strong>')
            .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

        out = out.replace(/\u0001(\d+)\u0001/g, (match, index) => codes[Number(index)] || '');
        out = out.replace(/\u0002(\d+)\u0002/g, (match, index) => links[Number(index)] || '');

        return out;
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[char]));
    }

    function formatReleaseDate(iso) {
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return '';
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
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

    /* =====================================================
       Journal: blog / documentation carousel + reader
       ===================================================== */

    let lastFocusedPost = null;

    function initJournal() {
        const panel = document.querySelector('[data-journal]');
        const track = document.querySelector('[data-journal-track]');
        const viewport = document.querySelector('[data-journal-viewport]');
        const refresh = document.querySelector('[data-journal-refresh]');
        if (!panel || !track || !viewport || typeof window.fetchPosts !== 'function') return;

        let posts = [];
        let loading = false;

        const count = panel.querySelector('[data-journal-count]');
        const prev = panel.querySelector('[data-journal-prev]');
        const next = panel.querySelector('[data-journal-next]');

        const gap = () => {
            const style = window.getComputedStyle(track);
            return parseFloat(style.columnGap || style.gap) || 20;
        };

        const step = () => {
            const card = track.querySelector('.eng-journal-card');
            return card ? card.getBoundingClientRect().width + gap() : viewport.clientWidth;
        };

        const perView = () => {
            if (window.innerWidth <= 700) return 1;
            if (window.innerWidth <= 1100) return 2;
            return 3;
        };

        const sync = () => {
            track.classList.toggle('is-sparse', posts.length > 0 && posts.length <= perView());

            if (!prev || !next) return;
            const max = viewport.scrollWidth - viewport.clientWidth;
            prev.disabled = viewport.scrollLeft <= 2;
            next.disabled = viewport.scrollLeft >= max - 2;
        };

        const go = (direction) => {
            viewport.scrollBy({
                left: step() * direction,
                behavior: REDUCED ? 'auto' : 'smooth'
            });
        };

        const render = () => {
            track.innerHTML = posts.map((post, index) => `
                <article class="eng-journal-card" data-post-index="${index}">
                    <div class="eng-journal-meta">
                        ${typeof window.labelsHtml === 'function' ? window.labelsHtml(post.labels) : ''}
                        <time datetime="${escapeHtml(post.date)}">${formatReleaseDate(post.date)}</time>
                    </div>
                    <h4>${escapeHtml(post.title)}</h4>
                    <p>${escapeHtml(typeof window.excerpt === 'function' ? window.excerpt(post.body, 150) : '')}</p>
                    <button class="eng-journal-open" type="button" data-post-open="${index}">
                        Read
                        <span aria-hidden="true">→</span>
                    </button>
                </article>
            `).join('');

            if (count) {
                count.textContent = `${String(posts.length).padStart(2, '0')} POST${posts.length === 1 ? '' : 'S'}`;
            }

            panel.hidden = false;
        };

        const load = (force) => {
            if (loading) return;
            loading = true;

            if (refresh) {
                refresh.disabled = true;
                refresh.classList.add('is-loading');
            }

            if (force && typeof window.clearBlogCache === 'function') {
                window.clearBlogCache();
            }

            window.fetchPosts()
                .then((data) => {
                    if (!Array.isArray(data) || !data.length) return;
                    posts = data;
                    render();
                    viewport.scrollLeft = 0;
                    window.requestAnimationFrame(sync);
                })
                .catch(() => {
                    /* Keep the current cards if a refresh fails. */
                })
                .finally(() => {
                    loading = false;
                    if (refresh) {
                        refresh.disabled = false;
                        refresh.classList.remove('is-loading');
                    }
                });
        };

        if (prev) prev.addEventListener('click', () => go(-1));
        if (next) next.addEventListener('click', () => go(1));
        viewport.addEventListener('scroll', () => window.requestAnimationFrame(sync), { passive: true });
        window.addEventListener('resize', sync);

        track.addEventListener('click', (event) => {
            const trigger = event.target.closest('[data-post-index]');
            if (!trigger) return;
            const post = posts[Number(trigger.getAttribute('data-post-index'))];
            if (post) openPost(post);
        });

        if (refresh) refresh.addEventListener('click', () => load(true));

        load(false);
    }

    function openPost(post) {
        const modal = document.getElementById('post-modal');
        if (!modal) return;

        lastFocusedPost = document.activeElement;

        const meta = modal.querySelector('[data-post-meta]');
        if (meta) {
            meta.innerHTML = `
                ${typeof window.labelsHtml === 'function' ? window.labelsHtml(post.labels) : ''}
                <time datetime="${escapeHtml(post.date)}">${formatReleaseDate(post.date)}</time>
            `;
        }

        const title = modal.querySelector('[data-post-title]');
        if (title) title.textContent = post.title;

        const body = modal.querySelector('[data-post-body]');
        if (body) {
            body.innerHTML = typeof window.renderMarkdown === 'function' ? window.renderMarkdown(post.body) : escapeHtml(post.body);
        }

        const link = modal.querySelector('[data-post-link]');
        if (link && post.url) link.href = post.url;

        modal.inert = false;
        modal.classList.add('open');
        document.documentElement.classList.add('post-open');

        const close = modal.querySelector('.eng-post-close');
        if (close) {
            let attempts = 0;
            const focusClose = () => {
                close.focus({ preventScroll: true });
                if (document.activeElement !== close && attempts < 12) {
                    attempts += 1;
                    window.setTimeout(focusClose, 30);
                }
            };
            focusClose();
        }
    }

    function closePost() {
        const modal = document.getElementById('post-modal');
        if (!modal || !modal.classList.contains('open')) return;

        modal.classList.remove('open');
        modal.inert = true;
        document.documentElement.classList.remove('post-open');

        if (lastFocusedPost && typeof lastFocusedPost.focus === 'function') {
            lastFocusedPost.focus({ preventScroll: true });
        }
        lastFocusedPost = null;
    }

    function initPostModal() {
        const modal = document.getElementById('post-modal');
        if (!modal || modal.dataset.ready === '1') return;
        modal.dataset.ready = '1';

        const close = modal.querySelector('.eng-post-close');
        if (close) close.addEventListener('click', closePost);

        modal.addEventListener('click', (event) => {
            if (event.target === modal) closePost();
        });

        document.addEventListener('keydown', (event) => {
            if (!modal.classList.contains('open')) return;

            if (event.key === 'Escape') {
                closePost();
                return;
            }

            if (event.key !== 'Tab') return;

            const focusable = Array.from(
                modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
            ).filter((el) => el.offsetParent !== null);

            if (!focusable.length) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
    }

    function initYear() {
        const year = document.querySelector('[data-current-year]');
        if (year) year.textContent = String(new Date().getFullYear());
    }
})();
