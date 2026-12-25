document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('fx-canvas');
    const ctx = canvas.getContext('2d');
    const openBtn = document.getElementById('open-letter-btn');
    const pandaBtn = document.getElementById('panda-btn');
    const modal = document.getElementById('letter-modal');
    const closeBtn = document.getElementById('close-letter-btn');
    const backdrop = document.getElementById('close-backdrop');
    const letterContent = document.getElementById('letter-content');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let isOpening = false;

    // 1. Estrellas
    const stars = Array.from({ length: 55 }, () => ({
        x: Math.random() * width,
        y: Math.random() * (height * 0.65),
        r: Math.random() * 1.4 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.03 + 0.01
    }));

    // 2. Nieve en 3 capas
    const snowLayers = [
        ...Array.from({ length: 55 }, () => ({
            layer: 0,
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.4 + 0.7,
            vy: Math.random() * 0.45 + 0.25,
            vx: Math.random() * 0.25 - 0.12,
            sway: Math.random() * 0.015 + 0.005,
            phase: Math.random() * Math.PI * 2,
            alpha: Math.random() * 0.45 + 0.25
        })),
        ...Array.from({ length: 40 }, () => ({
            layer: 1,
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 2.2 + 1.4,
            vy: Math.random() * 0.85 + 0.55,
            vx: Math.random() * 0.35 - 0.17,
            sway: Math.random() * 0.02 + 0.01,
            phase: Math.random() * Math.PI * 2,
            alpha: Math.random() * 0.55 + 0.35
        })),
        ...Array.from({ length: 16 }, () => ({
            layer: 2,
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 3.8 + 2.8,
            vy: Math.random() * 1.3 + 0.9,
            vx: Math.random() * 0.5 - 0.25,
            sway: Math.random() * 0.025 + 0.012,
            phase: Math.random() * Math.PI * 2,
            alpha: Math.random() * 0.28 + 0.18
        }))
    ];

    // 3. Destellos dorados
    const sparkles = Array.from({ length: 18 }, () => ({
        x: width * (0.25 + Math.random() * 0.5),
        y: height * (0.2 + Math.random() * 0.65),
        r: Math.random() * 2 + 1,
        vy: -(Math.random() * 0.35 + 0.15),
        vx: Math.random() * 0.3 - 0.15,
        phase: Math.random() * Math.PI * 2
    }));

    // 4. Partículas de ráfaga
    const burstParticles = [];

    function spawnBurst(x, y, isSnow = false) {
        const colors = isSnow
            ? ['#ffffff', '#e0f2fe', '#bae6fd', '#ffd166', '#ffffff']
            : ['#ffd166', '#fff3b0', '#ff4d6d', '#4cc9f0', '#ffffff', '#ff70a6'];

        const count = isSnow ? 30 : 46;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4.2 + 1.4;
            burstParticles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.8,
                size: Math.random() * 3.4 + 1.6,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1,
                decay: Math.random() * 0.018 + 0.012,
                shape: Math.random() > 0.45 ? 'circle' : 'diamond'
            });
        }
    }

    function render() {
        ctx.clearRect(0, 0, width, height);

        for (const s of stars) {
            s.phase += s.speed;
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(s.phase));
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 248, 220, ${twinkle * 0.85})`;
            ctx.fill();
        }

        for (const sp of sparkles) {
            sp.phase += 0.03;
            sp.y += sp.vy;
            sp.x += sp.vx + Math.sin(sp.phase) * 0.25;
            if (sp.y < height * 0.1) {
                sp.y = height * 0.82;
                sp.x = width * (0.25 + Math.random() * 0.5);
            }
            const a = 0.25 + 0.75 * Math.abs(Math.sin(sp.phase));
            ctx.save();
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#ffd166';
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 230, 140, ${a * 0.85})`;
            ctx.fill();
            ctx.restore();
        }

        for (const f of snowLayers) {
            f.phase += f.sway;
            f.y += f.vy;
            f.x += f.vx + Math.sin(f.phase) * (f.layer === 2 ? 0.55 : 0.3);

            if (f.y > height + 10) {
                f.y = -10;
                f.x = Math.random() * width;
            }
            if (f.x > width + 10) f.x = -10;
            if (f.x < -10) f.x = width + 10;

            ctx.beginPath();
            if (f.layer === 2) {
                const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
                grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
                grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = grad;
                ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2);
            } else {
                ctx.fillStyle = `rgba(240, 248, 255, ${f.alpha})`;
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            }
            ctx.fill();
        }

        for (let i = burstParticles.length - 1; i >= 0; i--) {
            const p = burstParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.075;
            p.vx *= 0.985;
            p.life -= p.decay;

            if (p.life <= 0) {
                burstParticles.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = p.color;

            if (p.shape === 'diamond') {
                ctx.translate(p.x, p.y);
                ctx.rotate(p.life * 4);
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        requestAnimationFrame(render);
    }

    render();

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    async function loadMessage() {
        try {
            const response = await fetch('mensaje.txt', { cache: 'no-store' });
            if (!response.ok) throw new Error('No se pudo cargar mensaje.txt');
            const text = await response.text();
            letterContent.textContent = text.trim();
        } catch (error) {
            letterContent.textContent =
                "¡Feliz Navidad, Sam!\n\nQue esta noche esté llena de magia, paz y alegría para ti y tu familia.\n\n(Consejo: abre con Live Server en VS Code para leer tu archivo mensaje.txt automáticamente).";
        }
    }
    loadMessage();

    // Interacción del Panda
    pandaBtn.addEventListener('click', () => {
        if (pandaBtn.classList.contains('jumping')) return;
        pandaBtn.classList.add('jumping');
        if (navigator.vibrate) navigator.vibrate(25);

        const rect = pandaBtn.getBoundingClientRect();
        spawnBurst(rect.left + rect.width * 0.78, rect.top + rect.height * 0.72, true);

        setTimeout(() => {
            pandaBtn.classList.remove('jumping');
        }, 750);
    });

    // Apertura del regalo -> carta
    function openGiftAndLetter() {
        if (isOpening) return;
        isOpening = true;
        if (navigator.vibrate) navigator.vibrate(30);

        openBtn.classList.add('shaking');
        const rect = openBtn.getBoundingClientRect();
        const bx = rect.left + rect.width / 2;
        const by = rect.top + rect.height * 0.35;

        setTimeout(() => {
            openBtn.classList.remove('shaking');
            openBtn.classList.add('opened');
            spawnBurst(bx, by, false);
        }, 380);

        setTimeout(() => {
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            spawnBurst(width / 2, height * 0.55, false);
        }, 880);

        setTimeout(() => {
            isOpening = false;
        }, 1100);
    }

    function closeLetter() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        setTimeout(() => {
            openBtn.classList.remove('opened');
        }, 420);
    }

    openBtn.addEventListener('click', openGiftAndLetter);
    closeBtn.addEventListener('click', closeLetter);
    backdrop.addEventListener('click', closeLetter);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeLetter();
        }
    });
});