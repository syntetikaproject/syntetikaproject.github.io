/* =========================================================
   Syntetika Engine — page interactions
   ========================================================= */

(function () {
    'use strict';

    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.addEventListener('DOMContentLoaded', () => {
        initReveal();
        initSubnav();
        initYear();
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

        const linkById = new Map();
        links.forEach((link) => {
            linkById.set(link.getAttribute('href').slice(1), link);
        });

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

    function initYear() {
        const year = document.querySelector('[data-current-year]');
        if (year) year.textContent = String(new Date().getFullYear());
    }
})();
