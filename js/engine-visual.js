/* =========================================================
   Syntetika Engine — generative visuals
   Two lightweight Canvas 2D systems: waveform terrain + flow field.
   No external libraries.
   ========================================================= */

(function () {
    'use strict';

    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TAU = Math.PI * 2;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    if (!window.matchMedia('(pointer: coarse)').matches && !REDUCED) {
        window.addEventListener('pointermove', (event) => {
            pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
            pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
        }, { passive: true });
    }

    function setupCanvas(canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(1, Math.round(rect.width || window.innerWidth));
        const height = Math.max(1, Math.round(rect.height || window.innerHeight));

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, width, height };
    }

    function createLoop(draw) {
        let frame = null;
        let running = false;
        let started = 0;

        function tick(now) {
            if (!running) return;
            if (!started) started = now;
            draw((now - started) / 1000);
            frame = window.requestAnimationFrame(tick);
        }

        return {
            start() {
                if (running || REDUCED) return;
                running = true;
                started = 0;
                frame = window.requestAnimationFrame(tick);
            },
            stop() {
                running = false;
                if (frame !== null) window.cancelAnimationFrame(frame);
                frame = null;
            },
            once(time) {
                draw(time || 3.2);
            }
        };
    }

    function observeVisibility(canvas, runner) {
        if (!('IntersectionObserver' in window)) {
            runner.start();
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) runner.start();
                else runner.stop();
            });
        }, { threshold: 0.01 });

        observer.observe(canvas);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) runner.stop();
            else runner.start();
        });
    }

    /* =====================================================
       Waveform terrain — hero
       ===================================================== */

    function createTerrain(canvas) {
        let surface = setupCanvas(canvas);
        if (!surface) return;

        const particles = [];
        let particleCount = 0;

        function seedParticles(width) {
            particleCount = width < 700 ? 42 : 78;
            particles.length = 0;
            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random(),
                    y: Math.random(),
                    speed: 0.008 + Math.random() * 0.022,
                    radius: 0.6 + Math.random() * 1.6,
                    alpha: 0.12 + Math.random() * 0.5,
                    seed: Math.random() * TAU
                });
            }
        }

        function resize() {
            surface = setupCanvas(canvas);
            if (surface) seedParticles(surface.width);
        }

        function draw(time) {
            if (!surface) return;
            const { ctx, width, height } = surface;

            pointer.x += (pointer.tx - pointer.x) * 0.04;
            pointer.y += (pointer.ty - pointer.y) * 0.04;

            ctx.clearRect(0, 0, width, height);

            // Sparse dust.
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                const y = ((p.y - time * p.speed) % 1 + 1) % 1;
                const px = p.x * width + Math.sin(time * 0.4 + p.seed) * 10 + pointer.x * 12;
                const py = y * height + pointer.y * 8;
                ctx.beginPath();
                ctx.arc(px, py, p.radius, 0, TAU);
                ctx.fillStyle = `rgba(181, 255, 106, ${p.alpha * 0.55})`;
                ctx.fill();
            }

            const lines = width < 700 ? 24 : 38;
            const cols = width < 700 ? 44 : 92;
            const horizon = height * 0.46;

            for (let line = 0; line < lines; line++) {
                const depth = line / (lines - 1);
                const base = horizon + depth * height * 0.5;
                const amplitude = height * 0.085 * (1 - depth * 0.55);
                const alpha = 0.13 + 0.58 * Math.pow(1 - depth, 1.7);
                const green = Math.round(255 - depth * 70);

                ctx.beginPath();
                for (let col = 0; col <= cols; col++) {
                    const nx = col / cols;
                    const phase = nx * Math.PI * 2;
                    const wave =
                        Math.sin(phase * 2.2 + time * 0.9 + depth * 3.2) * 0.55 +
                        Math.sin(phase * 5.1 - time * 1.35 + depth * 5.4) * 0.3 +
                        Math.sin(phase * 9.3 + time * 0.55 + depth * 9.0) * 0.12;

                    const px = nx * (width + 40) - 20;
                    const py = base - wave * amplitude + Math.sin(time * 0.4 + depth * 2) * height * 0.008;

                    if (col === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }

                ctx.strokeStyle = `rgba(140, ${green}, 50, ${alpha})`;
                ctx.lineWidth = line % 6 === 0 ? 1.3 : 0.7;
                ctx.stroke();
            }

            // A scanning pulse that travels across the terrain.
            const scan = (time * 0.12) % 1.4 - 0.2;
            const scanX = scan * width;
            const gradient = ctx.createLinearGradient(scanX - 90, 0, scanX + 90, 0);
            gradient.addColorStop(0, 'rgba(140, 255, 50, 0)');
            gradient.addColorStop(0.5, 'rgba(140, 255, 50, 0.16)');
            gradient.addColorStop(1, 'rgba(140, 255, 50, 0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(scanX - 90, 0, 180, height);
        }

        const runner = createLoop(draw);

        if (REDUCED) {
            seedParticles(surface.width);
            runner.once(3.4);
        } else {
            seedParticles(surface.width);
            observeVisibility(canvas, runner);
        }

        if ('ResizeObserver' in window) {
            let resizeTimer = null;
            new ResizeObserver(() => {
                window.clearTimeout(resizeTimer);
                resizeTimer = window.setTimeout(() => {
                    resize();
                    if (REDUCED) runner.once(3.4);
                }, 120);
            }).observe(canvas);
        } else {
            window.addEventListener('resize', resize);
        }
    }

    /* =====================================================
       Flow field — performance section
       ===================================================== */

    function createFlow(canvas) {
        let surface = setupCanvas(canvas);
        if (!surface) return;

        const particles = [];
        let count = 0;

        function seed(width, height) {
            count = width < 700 ? 120 : 260;
            particles.length = 0;
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    px: 0,
                    py: 0,
                    speed: 0.5 + Math.random() * 1.6,
                    alpha: 0.08 + Math.random() * 0.32
                });
                particles[i].px = particles[i].x;
                particles[i].py = particles[i].y;
            }
        }

        function resize() {
            surface = setupCanvas(canvas);
            if (!surface) return;
            seed(surface.width, surface.height);
            if (REDUCED) draw(3.2, true);
        }

        function draw(time, fresh) {
            if (!surface) return;
            const { ctx, width, height } = surface;

            pointer.x += (pointer.tx - pointer.x) * 0.03;
            pointer.y += (pointer.ty - pointer.y) * 0.03;

            if (fresh) {
                ctx.fillStyle = '#040604';
            } else {
                ctx.fillStyle = 'rgba(4, 6, 4, 0.14)';
            }
            ctx.fillRect(0, 0, width, height);

            const cx = width * 0.72 + pointer.x * 24;
            const cy = height * 0.5 + pointer.y * 16;
            const unit = Math.min(width, height);

            // Concentric distorted rings.
            for (let ring = 0; ring < 3; ring++) {
                const radius = unit * (0.17 + ring * 0.095);
                ctx.beginPath();
                for (let step = 0; step <= 120; step++) {
                    const angle = (step / 120) * TAU;
                    const wobble = Math.sin(angle * 3 + time * (0.5 + ring * 0.12)) * (6 + ring * 3)
                        + Math.cos(angle * 5 - time * 0.4) * (3 + ring * 2);
                    const r = radius + wobble;
                    const x = cx + Math.cos(angle) * r;
                    const y = cy + Math.sin(angle) * r * 0.72;
                    if (step === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.strokeStyle = `rgba(140, 255, 50, ${0.16 - ring * 0.035})`;
                ctx.lineWidth = ring === 0 ? 1.1 : 0.7;
                ctx.stroke();
            }

            // Crosshair.
            ctx.strokeStyle = 'rgba(140, 255, 50, 0.12)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx - unit * 0.34, cy);
            ctx.lineTo(cx + unit * 0.34, cy);
            ctx.moveTo(cx, cy - unit * 0.3);
            ctx.lineTo(cx, cy + unit * 0.3);
            ctx.stroke();

            // Flow particles.
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                const angle = Math.sin(p.x * 0.006 + time * 0.18) * Math.PI
                    + Math.cos(p.y * 0.004 - time * 0.12) * Math.PI;

                const vx = Math.cos(angle) * p.speed * 1.6 + 0.25;
                const vy = Math.sin(angle) * p.speed * 1.6 - 0.15;

                p.px = p.x;
                p.py = p.y;
                p.x += vx;
                p.y += vy;

                if (p.x < -10 || p.x > width + 10 || p.y < -10 || p.y > height + 10) {
                    p.x = Math.random() * width;
                    p.y = Math.random() * height;
                    p.px = p.x;
                    p.py = p.y;
                }

                ctx.beginPath();
                if (fresh) {
                    // Static preview: draw a directional dash instead of a one-frame trail.
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p.x + vx * 16, p.y + vy * 12);
                } else {
                    ctx.moveTo(p.px, p.py);
                    ctx.lineTo(p.x, p.y);
                }
                ctx.strokeStyle = `rgba(140, 255, 50, ${p.alpha})`;
                ctx.lineWidth = fresh ? 1 : 0.8;
                ctx.stroke();
            }

            // Technical tick marks around the rings.
            ctx.strokeStyle = 'rgba(181, 255, 106, 0.35)';
            for (let tick = 0; tick < 36; tick++) {
                const angle = (tick / 36) * TAU;
                const inner = unit * 0.4;
                const outer = inner + (tick % 3 === 0 ? 12 : 5);
                ctx.beginPath();
                ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
                ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
                ctx.stroke();
            }
        }

        const runner = createLoop((time) => draw(time, false));

        if (REDUCED) {
            seed(surface.width, surface.height);
            draw(3.2, true);
        } else {
            seed(surface.width, surface.height);
            observeVisibility(canvas, runner);
        }

        if ('ResizeObserver' in window) {
            let resizeTimer = null;
            new ResizeObserver(() => {
                window.clearTimeout(resizeTimer);
                resizeTimer = window.setTimeout(resize, 150);
            }).observe(canvas);
        } else {
            window.addEventListener('resize', resize);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const hero = document.getElementById('engine-hero-canvas');
        if (hero) createTerrain(hero);

        const flow = document.getElementById('engine-flow-canvas');
        if (flow) createFlow(flow);
    });
})();
