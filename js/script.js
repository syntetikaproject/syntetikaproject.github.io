/* Shared interactions for Syntetika Project */
(function () {
    'use strict';

    const prefersReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const phrases = [
        'Eksperimen & eksplorasi',
        'Menghubungkan suara & visual',
        'Belajar teknologi untuk seni',
        'Proses, bukan hasil akhir',
        'Menciptakan ruang dari kode'
    ];

    document.addEventListener('DOMContentLoaded', () => {
        initTypedText();
        initMobileMenu();
        initBackToTop();
        initScrollReveal();
        initFormSubmit();
        initActiveNavLink();
        initSmoothScroll();
        initNavbarScroll();
        initScrollProgress();
    });

    function initTypedText() {
        const el = document.getElementById('typed-text');
        if (!el) return;

        if (prefersReducedMotion()) {
            el.textContent = phrases[0];
            return;
        }

        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typingSpeed = 100;

        function type() {
            const current = phrases[phraseIndex];

            if (isDeleting) {
                el.textContent = current.substring(0, charIndex - 1);
                charIndex--;
                typingSpeed = 45;
            } else {
                el.textContent = current.substring(0, charIndex + 1);
                charIndex++;
                typingSpeed = 90;
            }

            if (!isDeleting && charIndex === current.length) {
                typingSpeed = 2200;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                typingSpeed = 400;
            }

            setTimeout(type, typingSpeed);
        }

        setTimeout(type, 400);
    }

    function initMobileMenu() {
        const toggle = document.querySelector('.nav-toggle');
        const menu = document.querySelector('.nav-menu');
        if (!toggle || !menu) return;

        if (!menu.id) menu.id = 'primary-menu';
        toggle.setAttribute('aria-controls', menu.id);
        toggle.setAttribute('aria-expanded', 'false');

        const icon = toggle.querySelector('i');

        function setOpen(open) {
            menu.classList.toggle('open', open);
            document.body.classList.toggle('nav-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
            if (icon) icon.className = open ? 'fas fa-times' : 'fas fa-bars';
        }

        toggle.addEventListener('click', () => {
            setOpen(!menu.classList.contains('open'));
        });

        menu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-menu') && !e.target.closest('.nav-toggle')) {
                setOpen(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                setOpen(false);
                toggle.focus();
            }
        });

        const desktop = window.matchMedia('(min-width: 769px)');
        const onChange = (e) => {
            if (e.matches) setOpen(false);
        };
        if (desktop.addEventListener) desktop.addEventListener('change', onChange);
        else desktop.addListener(onChange);
    }

    function initBackToTop() {
        const btn = document.querySelector('.back-to-top');
        if (!btn) return;

        let ticking = false;

        function update() {
            btn.classList.toggle('visible', window.scrollY > 500);
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }, { passive: true });

        update();

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion() ? 'auto' : 'smooth'
            });
        });
    }

    /**
     * Reveal cards as they enter the viewport. Safe for reduced motion and
     * for browsers without IntersectionObserver (content stays visible).
     */
    function initScrollReveal(root = document) {
        if (!('IntersectionObserver' in window) || prefersReducedMotion()) return;

        const selector = [
            '.project-featured',
            '.project-card',
            '.lab-teaser-card',
            '.lab-card',
            '.contact-info-card',
            '.artwork-card',
            '.blog-card',
            '.lab-note'
        ].join(',');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        const elements = root.querySelectorAll(selector);
        elements.forEach((el, index) => {
            if (el.dataset.revealed === '1') return;
            el.dataset.revealed = '1';
            el.classList.add('reveal');
            el.style.setProperty('--reveal-delay', `${(index % 6) * 60}ms`);
            observer.observe(el);
        });
    }

    // Let dynamically rendered content (artwork, blog) opt in.
    window.syntetikaReveal = initScrollReveal;

    function initFormSubmit() {
        const form = document.querySelector('.contact-form');
        if (!form) return;

        const action = form.getAttribute('action');
        if (action && action !== '#') return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            if (!btn) return;
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Pesan Terkirim!';
            btn.style.backgroundColor = '#00c853';
            btn.style.color = '#000';
            form.reset();

            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.backgroundColor = '';
                btn.style.color = '';
            }, 3000);
        });
    }

    function initActiveNavLink() {
        const links = document.querySelectorAll('.nav-menu a');
        if (!links.length) return;

        const normalize = (path) => path.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
        const current = normalize(window.location.pathname);
        const onBlog = /\/blog(\/|\.html)?/.test(window.location.pathname);

        links.forEach((link) => {
            link.classList.remove('active');
            link.removeAttribute('aria-current');

            const href = link.getAttribute('href');
            if (!href || href.startsWith('#')) return;

            let target;
            try {
                target = normalize(new URL(href, window.location.href).pathname);
            } catch (err) {
                return;
            }

            const isCurrent = current === target;
            const isLabOnBlog = onBlog && target.endsWith('/lab.html');

            if (isCurrent || isLabOnBlog) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            }
        });
    }

    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            const href = anchor.getAttribute('href');
            // Plain "#" is handled natively (scroll to top, e.g. back-to-top).
            if (!href || href === '#') return;

            anchor.addEventListener('click', (e) => {
                let el;
                try {
                    el = document.querySelector(href);
                } catch (err) {
                    return;
                }
                if (!el) return; // Let the browser handle missing anchors.

                e.preventDefault();
                el.scrollIntoView({
                    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                    block: 'start'
                });

                if (!el.hasAttribute('tabindex')) {
                    el.setAttribute('tabindex', '-1');
                }
                el.focus({ preventScroll: true });

                if (window.history.replaceState) {
                    try {
                        window.history.replaceState(null, '', href);
                    } catch (err) {
                        /* file:// previews can reject URL updates */
                    }
                }
            });
        });
    }

    function initNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        let ticking = false;
        const update = () => {
            navbar.classList.toggle('scrolled', window.scrollY > 8);
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }, { passive: true });

        update();
    }

    function initScrollProgress() {
        if (prefersReducedMotion()) return;

        const bar = document.createElement('div');
        bar.className = 'scroll-progress';
        bar.setAttribute('aria-hidden', 'true');
        bar.innerHTML = '<span></span>';
        document.body.appendChild(bar);

        const fill = bar.firstElementChild;
        let ticking = false;

        const update = () => {
            const doc = document.documentElement;
            const max = doc.scrollHeight - window.innerHeight;
            const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
            fill.style.transform = `scaleX(${ratio})`;
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }, { passive: true });

        window.addEventListener('resize', update);
        update();
    }
})();
