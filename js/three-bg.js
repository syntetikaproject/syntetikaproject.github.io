(function () {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
        // WebGL unavailable: keep the CSS gradient background.
        return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const isMobile = window.matchMedia('(pointer: coarse)').matches;
    const count = isMobile ? 550 : 1300;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color1 = new THREE.Color(0x00e5ff);
    const color2 = new THREE.Color(0x7c4dff);

    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 14;

        const c = Math.random() > 0.5 ? color1 : color2;
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Soft round sprite so particles don't render as hard squares.
    function createDotTexture() {
        const size = 64;
        const sprite = document.createElement('canvas');
        sprite.width = size;
        sprite.height = size;
        const ctx = sprite.getContext('2d');
        const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        return new THREE.CanvasTexture(sprite);
    }

    const material = new THREE.PointsMaterial({
        size: 0.05,
        map: createDotTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    camera.position.z = 7;

    let mouseX = 0;
    let mouseY = 0;

    if (!isMobile && !reduceMotion) {
        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
        }, { passive: true });
    }

    let raf = null;
    let running = false;

    function draw() {
        particles.rotation.y += 0.0006;
        particles.rotation.x += 0.0003;

        if (!isMobile) {
            camera.position.x += (mouseX * 0.25 - camera.position.x) * 0.015;
            camera.position.y += (mouseY * 0.25 - camera.position.y) * 0.015;
            camera.lookAt(scene.position);
        }

        renderer.render(scene, camera);
    }

    function loop() {
        if (!running) return;
        draw();
        raf = window.requestAnimationFrame(loop);
    }

    function start() {
        if (running || reduceMotion) return;
        running = true;
        raf = window.requestAnimationFrame(loop);
    }

    function stop() {
        running = false;
        if (raf !== null) window.cancelAnimationFrame(raf);
        raf = null;
    }

    function resize() {
        const nextWidth = canvas.clientWidth || window.innerWidth;
        const nextHeight = canvas.clientHeight || window.innerHeight;
        if (!nextWidth || !nextHeight) return;

        camera.aspect = nextWidth / nextHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(nextWidth, nextHeight);
        if (!running) draw();
    }

    if ('ResizeObserver' in window) {
        new ResizeObserver(resize).observe(canvas);
    } else {
        window.addEventListener('resize', resize);
    }

    // Only animate while the hero is on screen.
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) start();
                else stop();
            });
        }, { threshold: 0.01 }).observe(canvas);
    } else {
        start();
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
    });

    // Draw the first frame (also the only frame when reduced motion is on).
    draw();
    start();
})();

