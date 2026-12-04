(() => {
  const COLOR_FIELDS = [
    { key: 'canvas', label: 'Фон сторінки', group: 'base' },
    { key: 'surface', label: 'Картки та панелі', group: 'base' },
    { key: 'sidebarBg', label: 'Бокова панель', group: 'base' },
    { key: 'accent', label: 'Основний акцент', group: 'base' },
    { key: 'secondary', label: 'Додатковий акцент', group: 'base' },
    { key: 'ink', label: 'Основний текст', group: 'text' },
    { key: 'inkSecondary', label: 'Вторинний текст', group: 'text' },
    { key: 'border', label: 'Рамки та лінії', group: 'text' },
    { key: 'success', label: 'Успіх / Оцінки', group: 'text' },
    { key: 'danger', label: 'Помилки / Борги', group: 'text' },
    { key: 'badgeSelective', label: 'Бейдж «Вибіркова»', group: 'badges' },
    { key: 'badgeFlow', label: 'Бейдж «Потік»', group: 'badges' },
    { key: 'badgeLecture', label: 'Бейдж «Лекц.»', group: 'badges' },
    { key: 'badgeLab', label: 'Бейдж «Лаб.»', group: 'badges' },
    { key: 'badgePractice', label: 'Бейдж «Прак.»', group: 'badges' }
  ];

  const QUICK_ACCENTS = [
    { hex: '#00E5FF', sec: '#FF2A85', name: 'Кібер Ціан' },
    { hex: '#FF7EB3', sec: '#C084FC', name: 'Сакура' },
    { hex: '#39C5BB', sec: '#FF5CA8', name: 'Міку' },
    { hex: '#CBA6F7', sec: '#FAB387', name: 'Лаванда' },
    { hex: '#84FF3A', sec: '#FF7A00', name: 'EVA-01' },
    { hex: '#EF4444', sec: '#F59E0B', name: 'Акацукі' },
    { hex: '#7DD3FC', sec: '#FB7185', name: 'Сутінки' },
    { hex: '#34D399', sec: '#FBBF24', name: 'Смарагд' },
    { hex: '#7FA7FF', sec: '#F59445', name: 'Політехніка' },
    { hex: '#F472B6', sec: '#38BDF8', name: 'Неон-Пінк' }
  ];

  const FX_OPTIONS = [
    { id: 'none', label: 'Вимкнено' },
    { id: 'glitch', label: 'Кібер-глітч' },
    { id: 'netrunner', label: 'Нейромережа' },
    { id: 'sakura', label: 'Сакура' },
    { id: 'stars', label: 'Зірки' },
    { id: 'fireflies', label: 'Світлячки' },
    { id: 'aurora', label: 'Сяйво (Aurora)' },
    { id: 'rain', label: 'Кібер-дощ' },
    { id: 'matrix', label: 'Матриця' },
    { id: 'bubbles', label: 'Боке / Кульки' },
    { id: 'snow', label: 'Сніг' }
  ];

  const GLOW_OPTIONS = [
    { id: 'none', label: 'Немає', intensity: 0 },
    { id: 'subtle', label: 'М’яке', intensity: 40 },
    { id: 'vibrant', label: 'Неон', intensity: 85 }
  ];

  const MATRIX_CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ZTU';

  /* ------------------------------------------------------------------------
     1. LIGHTWEIGHT AMBIENT ANIME FX ENGINE (Canvas, zero pointer capture)
     ------------------------------------------------------------------------ */
  const fxEngine = (() => {
    let canvas = null;
    let ctx = null;
    let rafId = 0;
    let mode = 'none';
    let densityPct = 100;
    let particles = [];
    let w = 0;
    let h = 0;
    let tick = 0;

    const reducedMotion = () =>
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getSpeed = () => {
      const raw = parseFloat(document.documentElement.getAttribute('data-ztu-fx-speed') || '1');
      return Number.isFinite(raw) ? Math.min(3, Math.max(0.2, raw)) : 1;
    };

    const getDensity = () => {
      const raw = parseInt(document.documentElement.getAttribute('data-ztu-fx-density') || '100', 10);
      return Number.isFinite(raw) ? Math.min(200, Math.max(20, raw)) : 100;
    };

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mode !== 'none') seedParticles(mode, densityPct);
    };

    const scaleCount = (base, min, max, dens) =>
      Math.max(min, Math.min(max, Math.round(base * (dens / 100))));

    const seedParticles = (fxType, dens) => {
      particles = [];
      if (fxType === 'sakura') {
        const count = scaleCount(Math.floor(w / 46), 8, 80, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            size: 6 + Math.random() * 7,
            vx: -0.35 - Math.random() * 0.55,
            vy: 0.65 + Math.random() * 0.9,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.03,
            sway: Math.random() * Math.PI * 2,
            alpha: 0.45 + Math.random() * 0.42
          });
        }
      } else if (fxType === 'stars') {
        const count = scaleCount(Math.floor(w / 28), 14, 130, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 0.8 + Math.random() * 2.0,
            phase: Math.random() * Math.PI * 2,
            speed: 0.015 + Math.random() * 0.032,
            vy: -0.08 - Math.random() * 0.16
          });
        }
      } else if (fxType === 'fireflies') {
        const count = scaleCount(Math.floor(w / 48), 8, 70, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 2.2 + Math.random() * 3.2,
            vx: (Math.random() - 0.5) * 0.55,
            vy: (Math.random() - 0.5) * 0.45,
            phase: Math.random() * Math.PI * 2,
            pulse: 0.02 + Math.random() * 0.03,
            alt: Math.random() > 0.45
          });
        }
      } else if (fxType === 'rain') {
        const count = scaleCount(Math.floor(w / 32), 12, 120, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            len: 14 + Math.random() * 24,
            vy: 5.5 + Math.random() * 5.5,
            alt: Math.random() > 0.55,
            alpha: 0.18 + Math.random() * 0.32
          });
        }
      } else if (fxType === 'matrix') {
        const colGap = Math.max(22, Math.round(44 * (100 / Math.max(50, dens))));
        const cols = Math.min(80, Math.max(10, Math.floor(w / colGap)));
        for (let i = 0; i < cols; i++) {
          particles.push({
            x: (i + 0.5) * (w / cols),
            y: Math.random() * h,
            vy: 1.4 + Math.random() * 2.4,
            size: 12 + Math.floor(Math.random() * 4),
            char: MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)],
            alpha: 0.22 + Math.random() * 0.34,
            swap: 0
          });
        }
      } else if (fxType === 'bubbles') {
        const count = scaleCount(Math.floor(w / 62), 6, 55, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 8 + Math.random() * 22,
            vy: -0.25 - Math.random() * 0.55,
            sway: Math.random() * Math.PI * 2,
            alt: Math.random() > 0.5,
            alpha: 0.08 + Math.random() * 0.16
          });
        }
      } else if (fxType === 'snow') {
        const count = scaleCount(Math.floor(w / 36), 10, 100, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 1.4 + Math.random() * 2.6,
            vy: 0.45 + Math.random() * 0.85,
            sway: Math.random() * Math.PI * 2,
            alpha: 0.35 + Math.random() * 0.45
          });
        }
      } else if (fxType === 'aurora') {
        const ribbons = scaleCount(3, 2, 5, dens);
        for (let i = 0; i < ribbons; i++) {
          particles.push({
            yBase: h * (0.1 + i * 0.12),
            amp: 26 + i * 16,
            freq: 0.0022 + i * 0.0007,
            phase: i * 1.9,
            speed: 0.008 + i * 0.004,
            alt: i % 2 === 1
          });
        }
      } else if (fxType === 'glitch') {
        const count = scaleCount(12, 5, 28, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            bw: 28 + Math.random() * 140,
            bh: 1.5 + Math.random() * 3.5,
            ttl: Math.floor(Math.random() * 45),
            alt: Math.random() > 0.5,
            alpha: 0.14 + Math.random() * 0.28
          });
        }
      } else if (fxType === 'netrunner') {
        const count = scaleCount(Math.floor(w / 46), 14, 52, dens);
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.65,
            vy: (Math.random() - 0.5) * 0.65,
            r: 1.6 + Math.random() * 1.8,
            alt: Math.random() > 0.5
          });
        }
      }
    };

    const draw = () => {
      if (!ctx || mode === 'none') return;
      if (document.hidden) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      const speed = getSpeed();
      tick += speed;

      ctx.clearRect(0, 0, w, h);
      const cs = getComputedStyle(document.documentElement);
      const accent = cs.getPropertyValue('--ztu-blue').trim() || '#FF7EB3';
      const secondary = cs.getPropertyValue('--ztu-orange').trim() || '#C084FC';
      const isDark = document.documentElement.getAttribute('data-ztu-theme') === 'dark';

      if (mode === 'sakura') {
        for (const p of particles) {
          p.sway += 0.022 * speed;
          p.x += (p.vx + Math.sin(p.sway) * 0.45) * speed;
          p.y += p.vy * speed;
          p.rot += p.vrot * speed;
          if (p.y > h + 20) { p.y = -18; p.x = Math.random() * w; }
          if (p.x < -20) p.x = w + 18;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = isDark ? '#FF9EC7' : '#FF7EB3';
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.5);
          ctx.bezierCurveTo(p.size * 0.65, -p.size * 0.55, p.size * 0.7, p.size * 0.45, 0, p.size * 0.6);
          ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.45, -p.size * 0.65, -p.size * 0.55, 0, -p.size * 0.5);
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === 'stars') {
        for (const p of particles) {
          p.phase += p.speed * speed;
          p.y += p.vy * speed;
          if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
          const a = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase));
          ctx.globalAlpha = a;
          ctx.fillStyle = p.r > 2 ? secondary : accent;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'fireflies') {
        for (const p of particles) {
          p.phase += p.pulse * speed;
          p.x += (p.vx + Math.sin(p.phase * 0.7) * 0.25) * speed;
          p.y += (p.vy + Math.cos(p.phase * 0.6) * 0.25) * speed;
          if (p.x < -16) p.x = w + 16;
          if (p.x > w + 16) p.x = -16;
          if (p.y < -16) p.y = h + 16;
          if (p.y > h + 16) p.y = -16;
          const glow = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase));
          const color = p.alt ? secondary : accent;
          ctx.save();
          ctx.globalAlpha = glow * 0.35;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === 'rain') {
        ctx.lineWidth = 1.25;
        for (const p of particles) {
          p.y += p.vy * speed;
          if (p.y - p.len > h) { p.y = -p.len; p.x = Math.random() * w; }
          ctx.globalAlpha = p.alpha;
          ctx.strokeStyle = p.alt ? secondary : accent;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 1.5, p.y + p.len);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'matrix') {
        ctx.textAlign = 'center';
        for (const p of particles) {
          p.y += p.vy * speed;
          p.swap += speed;
          if (p.swap > 9) {
            p.swap = 0;
            p.char = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
          }
          if (p.y > h + 24) { p.y = -20; }
          ctx.font = `600 ${p.size}px "JetBrains Mono", Consolas, monospace`;
          ctx.globalAlpha = p.alpha * 0.45;
          ctx.fillStyle = accent;
          ctx.fillText(p.char, p.x, p.y - p.size * 1.1);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = secondary;
          ctx.fillText(p.char, p.x, p.y);
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'bubbles') {
        for (const p of particles) {
          p.sway += 0.015 * speed;
          p.x += Math.sin(p.sway) * 0.35 * speed;
          p.y += p.vy * speed;
          if (p.y < -p.r * 2) { p.y = h + p.r * 2; p.x = Math.random() * w; }
          const color = p.alt ? secondary : accent;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = p.alpha * 1.8;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === 'snow') {
        for (const p of particles) {
          p.sway += 0.018 * speed;
          p.x += Math.sin(p.sway) * 0.35 * speed;
          p.y += p.vy * speed;
          if (p.y > h + 8) { p.y = -8; p.x = Math.random() * w; }
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = isDark ? '#E8F4FF' : '#94B8D8';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'aurora') {
        for (const r of particles) {
          const ph = r.phase + tick * r.speed;
          const grad = ctx.createLinearGradient(0, r.yBase - 90, 0, r.yBase + 130);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(0.5, r.alt ? secondary : accent);
          grad.addColorStop(1, 'transparent');
          ctx.save();
          ctx.globalAlpha = isDark ? 0.14 : 0.10;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, r.yBase);
          for (let x = 0; x <= w; x += 64) {
            const y = r.yBase + Math.sin(x * r.freq + ph) * r.amp + Math.cos(x * r.freq * 0.5 - ph * 0.7) * (r.amp * 0.5);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, r.yBase + 160);
          ctx.lineTo(0, r.yBase + 160);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === 'glitch') {
        // Subtle Night City scanline sweep
        const scanY = (tick * 2.2) % (h + 120) - 60;
        const sGrad = ctx.createLinearGradient(0, scanY - 36, 0, scanY + 36);
        sGrad.addColorStop(0, 'transparent');
        sGrad.addColorStop(0.5, accent);
        sGrad.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = 0.06;
        ctx.fillStyle = sGrad;
        ctx.fillRect(0, scanY - 36, w, 72);
        ctx.restore();

        // Crisp neon horizontal cyber-glitch bars
        for (const p of particles) {
          p.ttl -= speed;
          if (p.ttl <= 0) {
            p.x = Math.random() * w;
            p.y = Math.random() * h;
            p.bw = 26 + Math.random() * 160;
            p.bh = 1.5 + Math.random() * 3;
            p.ttl = 14 + Math.random() * 50;
            p.alt = Math.random() > 0.45;
          }
          if (p.ttl < 10) {
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.alt ? secondary : accent;
            ctx.fillRect(p.x, p.y, p.bw, p.bh);
            // RGB chromatic split echo bar
            ctx.globalAlpha = p.alpha * 0.55;
            ctx.fillStyle = p.alt ? accent : '#FF2A55';
            ctx.fillRect(p.x + 4, p.y + 1.5, p.bw * 0.72, p.bh * 0.8);
          }
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'netrunner') {
        const linkDist = 145;
        for (const p of particles) {
          p.x += p.vx * speed;
          p.y += p.vy * speed;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
        ctx.lineWidth = 1;
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < linkDist * linkDist) {
              const dist = Math.sqrt(d2);
              ctx.globalAlpha = (1 - dist / linkDist) * 0.28;
              ctx.strokeStyle = a.alt ? secondary : accent;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
        for (const p of particles) {
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = p.alt ? secondary : accent;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(draw);
    };

    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (canvas) {
        canvas.remove();
        canvas = null;
        ctx = null;
      }
      mode = 'none';
    };

    const sync = () => {
      const enabled = document.documentElement.getAttribute('data-ztu-enabled') === 'true';
      const nextMode = enabled && !reducedMotion()
        ? (document.documentElement.getAttribute('data-ztu-fx') || 'none')
        : 'none';
      const nextDens = getDensity();

      if (nextMode === 'none') {
        stop();
        return;
      }
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'ztu-fx-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
        resize();
      }
      if (mode !== nextMode || densityPct !== nextDens) {
        mode = nextMode;
        densityPct = nextDens;
        seedParticles(mode, densityPct);
      }
      if (!rafId) rafId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize, { passive: true });
    return { sync, stop };
  })();

  /* ------------------------------------------------------------------------
     2. UNIVERSAL LIVE THEME & COLOR STUDIO DRAWER
     ------------------------------------------------------------------------ */
  const buildStudio = () => {
    if (document.getElementById('ztu-studio-drawer')) return;
    const T = window.__ZTU_THEMES__;
    const P = window.__ZTU_PREFS__;
    const I = window.__ZTU_ICONS__;
    if (!T || !P) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'ztu-studio-backdrop';

    const drawer = document.createElement('aside');
    drawer.id = 'ztu-studio-drawer';
    drawer.className = 'ztu-studio';
    drawer.setAttribute('aria-label', 'Студія тем та кольорів');
    drawer.setAttribute('aria-hidden', 'true');

    drawer.innerHTML = `
      <div class="ztu-studio__head">
        <div class="ztu-studio__title-wrap">
          ${I?.ui?.palette || ''}
          <div>
            <h2 class="ztu-studio__title">Студія тем і кольорів</h2>
            <p class="ztu-studio__sub">Миттєвий перегляд змін у кабінеті</p>
          </div>
        </div>
        <button type="button" class="ztu-studio__close" aria-label="Закрити студію">${I?.ui?.close || '×'}</button>
      </div>

      <div class="ztu-studio__tabs" role="tablist">
        <button type="button" class="ztu-studio__tab" role="tab" data-tab="presets" aria-selected="true">Теми</button>
        <button type="button" class="ztu-studio__tab" role="tab" data-tab="colors" aria-selected="false">Кольори</button>
        <button type="button" class="ztu-studio__tab" role="tab" data-tab="fx" aria-selected="false">Фон і FX</button>
        <button type="button" class="ztu-studio__tab" role="tab" data-tab="style" aria-selected="false">Стиль</button>
        <button type="button" class="ztu-studio__tab" role="tab" data-tab="panel" aria-selected="false">Панель</button>
      </div>

      <div class="ztu-studio__body">
        <div class="ztu-studio__toast" id="ztu-studio-toast" hidden></div>

        <!-- TAB 1: PRESETS WITH SEARCH & CATEGORY FILTERS -->
        <section class="ztu-studio__panel" data-panel="presets">
          <input type="search" class="ztu-studio__input" id="ztu-preset-search" placeholder="Пошук теми (напр. Сакура, Міку, OLED)...">
          <div class="ztu-studio__filter-row" id="ztu-preset-filters">
            <button type="button" class="ztu-studio__chip" data-pfilter="all" aria-pressed="true">Усі</button>
            <button type="button" class="ztu-studio__chip" data-pfilter="anime" aria-pressed="false">Аніме</button>
            <button type="button" class="ztu-studio__chip" data-pfilter="classic" aria-pressed="false">Класика</button>
            <button type="button" class="ztu-studio__chip" data-pfilter="dark" aria-pressed="false">Темні</button>
            <button type="button" class="ztu-studio__chip" data-pfilter="light" aria-pressed="false">Світлі</button>
            <button type="button" class="ztu-studio__chip" data-pfilter="saved" aria-pressed="false">Мої</button>
          </div>
          <div class="ztu-preset-grid" id="ztu-presets-grid"></div>
          <div class="ztu-studio__section-title" id="ztu-saved-heading" style="margin-top:14px"><span>Мої збережені теми</span></div>
          <div class="ztu-color-list" id="ztu-presets-saved"></div>
        </section>

        <!-- TAB 2: CATEGORIZED COLOR CUSTOMIZER -->
        <section class="ztu-studio__panel" data-panel="colors" hidden>
          <div class="ztu-studio__section-title">
            <span>Швидкий акцент (1 клік)</span>
            <span class="ztu-contrast-badge is-good" id="ztu-contrast-badge">Контраст: —</span>
          </div>
          <div class="ztu-accent-swatches" id="ztu-quick-accents"></div>

          <div class="ztu-studio__btn-row" style="margin:10px 0">
            <button type="button" class="ztu-studio__btn" id="ztu-rand-dark">Випадкова темна</button>
            <button type="button" class="ztu-studio__btn" id="ztu-rand-light">Випадкова світла</button>
          </div>

          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Основна палітра</summary>
            <div class="ztu-acc__body">
              <div class="ztu-color-list" id="ztu-colors-base"></div>
            </div>
          </details>

          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Бейджі розкладу (Червоний / Синій / Лаби)</summary>
            <div class="ztu-acc__body">
              <div class="ztu-color-list" id="ztu-colors-badges"></div>
            </div>
          </details>

          <details class="ztu-acc">
            <summary class="ztu-acc__sum">Текст, рамки та статуси</summary>
            <div class="ztu-acc__body">
              <div class="ztu-color-list" id="ztu-colors-text"></div>
            </div>
          </details>

          <div class="ztu-studio__field" style="margin-top:12px">
            <div class="ztu-studio__field-head"><span>Зберегти власний пресет</span></div>
            <div class="ztu-studio__btn-row">
              <input type="text" class="ztu-studio__input" id="ztu-save-name" placeholder="Назва теми (напр. Моя Аніме)" maxlength="36" style="flex:1 1 170px">
              <button type="button" class="ztu-studio__btn ztu-studio__btn--primary" id="ztu-save-preset-btn" style="flex:0 0 auto">Зберегти</button>
            </div>
          </div>

          <div class="ztu-studio__btn-row" style="margin-top:10px">
            <button type="button" class="ztu-studio__btn" id="ztu-reset-custom">Скинути налаштування кольорів</button>
          </div>
        </section>

        <!-- TAB 3: BACKGROUND & AMBIENT FX -->
        <section class="ztu-studio__panel" data-panel="fx" hidden>
          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Атмосферні ефекти (FX)</summary>
            <div class="ztu-acc__body">
              <div class="ztu-studio__chips" id="ztu-fx-chips"></div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head">
                  <span>Швидкість ефекту</span>
                  <span class="ztu-studio__field-val" id="ztu-val-fxspeed">1.0x</span>
                </div>
                <input type="range" class="ztu-studio__range" id="ztu-range-fxspeed" min="0.2" max="3.0" step="0.1" value="1.0">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head">
                  <span>Щільність частинок</span>
                  <span class="ztu-studio__field-val" id="ztu-val-fxdensity">100%</span>
                </div>
                <input type="range" class="ztu-studio__range" id="ztu-range-fxdensity" min="20" max="200" step="10" value="100">
              </div>
            </div>
          </details>

          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Шпалери та патерни</summary>
            <div class="ztu-acc__body">
              <input type="url" class="ztu-studio__input" id="ztu-bg-url" placeholder="Пряме посилання (.jpg/.png/.webp) або файл з ПК">
              <input type="file" id="ztu-bg-file" accept="image/*" hidden>
              <div class="ztu-studio__btn-row">
                <button type="button" class="ztu-studio__btn ztu-studio__btn--primary" id="ztu-upload-bg">Завантажити з ПК</button>
                <button type="button" class="ztu-studio__btn" id="ztu-apply-bg">Застосувати URL</button>
                <button type="button" class="ztu-studio__btn" id="ztu-clear-bg">Прибрати</button>
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Вбудований патерн / градієнт</span></div>
                <div class="ztu-studio__chips" id="ztu-bgpattern-chips">
                  <button type="button" class="ztu-studio__chip" data-bgpattern="none" aria-pressed="true">Колір теми</button>
                  <button type="button" class="ztu-studio__chip" data-bgpattern="gradient" aria-pressed="false">Градієнт</button>
                  <button type="button" class="ztu-studio__chip" data-bgpattern="cyber-grid" aria-pressed="false">Кібер-сітка</button>
                  <button type="button" class="ztu-studio__chip" data-bgpattern="anime-sky" aria-pressed="false">Сутінки</button>
                  <button type="button" class="ztu-studio__chip" data-bgpattern="dots" aria-pressed="false">Манга-крапки</button>
                  <button type="button" class="ztu-studio__chip" data-bgpattern="waves" aria-pressed="false">Неон-хвилі</button>
                </div>
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Швидкі кольори фону (1 клік)</span></div>
                <div class="ztu-accent-swatches" id="ztu-bg-swatches"></div>
              </div>
              <div class="ztu-color-list">
                <div class="ztu-color-row">
                  <span class="ztu-color-row__label">Колір фону 1</span>
                  <div class="ztu-color-row__controls">
                    <input type="text" class="ztu-color-row__hex" id="ztu-bgc1-hex" maxlength="7" aria-label="Колір фону 1 HEX">
                    <input type="color" class="ztu-color-row__picker" id="ztu-bgc1-pick" aria-label="Колір фону 1">
                  </div>
                </div>
                <div class="ztu-color-row">
                  <span class="ztu-color-row__label">Колір фону 2</span>
                  <div class="ztu-color-row__controls">
                    <input type="text" class="ztu-color-row__hex" id="ztu-bgc2-hex" maxlength="7" aria-label="Колір фону 2 HEX">
                    <input type="color" class="ztu-color-row__picker" id="ztu-bgc2-pick" aria-label="Колір фону 2">
                  </div>
                </div>
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Кут градієнта / хвиль</span><span class="ztu-studio__field-val" id="ztu-val-bgangle">145°</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-bgangle" min="0" max="360" step="15" value="145">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Яскравість патерну фону</span><span class="ztu-studio__field-val" id="ztu-val-bgpop">75%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-bgpop" min="15" max="100" step="5" value="75">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Позиція шпалер</span></div>
                <div class="ztu-studio__chips" id="ztu-bgpos-chips">
                  <button type="button" class="ztu-studio__chip" data-bgpos="center center" aria-pressed="true">Центр</button>
                  <button type="button" class="ztu-studio__chip" data-bgpos="center top" aria-pressed="false">Зверху</button>
                  <button type="button" class="ztu-studio__chip" data-bgpos="center bottom" aria-pressed="false">Знизу</button>
                  <button type="button" class="ztu-studio__chip" data-bgpos="left center" aria-pressed="false">Зліва</button>
                  <button type="button" class="ztu-studio__chip" data-bgpos="right center" aria-pressed="false">Справа</button>
                </div>
              </div>
            </div>
          </details>

          <details class="ztu-acc">
            <summary class="ztu-acc__sum">Фільтри фону (Боке / Ч/Б / Віньєтка)</summary>
            <div class="ztu-acc__body">
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Затемнення фону</span><span class="ztu-studio__field-val" id="ztu-val-bgdim">65%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-bgdim" min="0" max="95" step="5" value="65">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Розмиття шпалер (Боке)</span><span class="ztu-studio__field-val" id="ztu-val-bgblur">0px</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-bgblur" min="0" max="24" step="1" value="0">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Насиченість (0% = Ч/Б манга)</span><span class="ztu-studio__field-val" id="ztu-val-bgsat">100%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-bgsat" min="0" max="200" step="10" value="100">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Масштаб (Зум фону)</span><span class="ztu-studio__field-val" id="ztu-val-bgscale">100%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-bgscale" min="100" max="150" step="5" value="100">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Кіно-віньєтка по краях</span><span class="ztu-studio__field-val" id="ztu-val-bgvig">0%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-bgvig" min="0" max="100" step="5" value="0">
              </div>
            </div>
          </details>
        </section>

        <!-- TAB 4: STYLE, LAYOUT & JSON BACKUP -->
        <section class="ztu-studio__panel" data-panel="style" hidden>
          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Неон, скло та рамки</summary>
            <div class="ztu-acc__body">
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Інтенсивність неона</span><span class="ztu-studio__field-val" id="ztu-val-neon">0%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-neon" min="0" max="100" step="5" value="0">
                <div class="ztu-studio__chips" id="ztu-glow-chips" style="margin-top:4px"></div>
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Прозорість карток</span><span class="ztu-studio__field-val" id="ztu-val-opacity">100%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-opacity" min="25" max="100" step="5" value="100">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Скляний ефект (Blur)</span><span class="ztu-studio__field-val" id="ztu-val-glass">0px</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-glass" min="0" max="20" step="1" value="0">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Скруглення кутів</span><span class="ztu-studio__field-val" id="ztu-val-radius">12px</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-radius" min="4" max="20" step="1" value="12">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Товщина рамок</span></div>
                <div class="ztu-studio__chips" id="ztu-borderw-chips">
                  <button type="button" class="ztu-studio__chip" data-borderw="1" aria-pressed="true">Тонкі (1px)</button>
                  <button type="button" class="ztu-studio__chip" data-borderw="2" aria-pressed="false">Жирні (2px)</button>
                </div>
              </div>
            </div>
          </details>

          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Макет, шрифт та анімації</summary>
            <div class="ztu-acc__body">
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Ширина сторінок</span><span class="ztu-studio__field-val" id="ztu-val-width">Стандарт (1360px)</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-width" min="1100" max="2600" step="60" value="1360">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Масштаб шрифту</span><span class="ztu-studio__field-val" id="ztu-val-fontscale">100%</span></div>
                <input type="range" class="ztu-studio__range" id="ztu-range-fontscale" min="90" max="115" step="1" value="100">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Шрифт інтерфейсу</span></div>
                <select class="ztu-studio__select" id="ztu-select-font"></select>
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Формат часу в розкладі</span></div>
                <div class="ztu-studio__chips" id="ztu-timefmt-chips">
                  <button type="button" class="ztu-studio__chip" data-timefmt="inline" aria-pressed="true">В рядок (08:30)</button>
                  <button type="button" class="ztu-studio__chip" data-timefmt="stacked" aria-pressed="false">Стовпчик (08/30)</button>
                </div>
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Анімації інтерфейсу</span></div>
                <div class="ztu-studio__chips" id="ztu-motion-chips">
                  <button type="button" class="ztu-studio__chip" data-motion="smooth" aria-pressed="true">Плавні</button>
                  <button type="button" class="ztu-studio__chip" data-motion="fast" aria-pressed="false">Швидкі</button>
                  <button type="button" class="ztu-studio__chip" data-motion="off" aria-pressed="false">Вимкнено</button>
                </div>
              </div>
            </div>
          </details>

          <details class="ztu-acc">
            <summary class="ztu-acc__sum">Експорт / Імпорт теми (JSON)</summary>
            <div class="ztu-acc__body">
              <textarea class="ztu-studio__textarea" id="ztu-json-io" placeholder="Натисніть «Експорт», щоб отримати JSON поточної теми, або вставте сюди JSON і натисніть «Імпорт»"></textarea>
              <div class="ztu-studio__btn-row">
                <button type="button" class="ztu-studio__btn" id="ztu-export-json">Експорт (копіювати)</button>
                <button type="button" class="ztu-studio__btn ztu-studio__btn--primary" id="ztu-import-json">Імпортувати JSON</button>
              </div>
            </div>
          </details>
        </section>

        <!-- TAB 5: STUDIO PANEL CUSTOMIZATION -->
        <section class="ztu-studio__panel" data-panel="panel" hidden>
          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Швидкі стилі скла панелі</summary>
            <div class="ztu-acc__body">
              <div class="ztu-studio__chips" id="ztu-studio-presets">
                <button type="button" class="ztu-studio__chip" data-spreset="crystal">Кришталь (35%)</button>
                <button type="button" class="ztu-studio__chip" data-spreset="frosted">Матове скло (70%)</button>
                <button type="button" class="ztu-studio__chip" data-spreset="solid">Щільна (100%)</button>
              </div>
            </div>
          </details>

          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Прозорість і розмиття панелі</summary>
            <div class="ztu-acc__body">
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head">
                  <span>Прозорість панелі Студії</span>
                  <span class="ztu-studio__field-val" id="ztu-val-studio-opacity">82%</span>
                </div>
                <input type="range" class="ztu-studio__range" id="ztu-range-studio-opacity" min="15" max="100" step="5" value="82">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head">
                  <span>Розмиття скла панелі (0px = чітке)</span>
                  <span class="ztu-studio__field-val" id="ztu-val-studio-blur">10px</span>
                </div>
                <input type="range" class="ztu-studio__range" id="ztu-range-studio-blur" min="0" max="24" step="1" value="10">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Фон сайту за панеллю</span></div>
                <div class="ztu-studio__chips" id="ztu-studio-dim-chips">
                  <button type="button" class="ztu-studio__chip" data-sdim="true" aria-pressed="true">Злегка затемнити</button>
                  <button type="button" class="ztu-studio__chip" data-sdim="false" aria-pressed="false">Без затемнення</button>
                </div>
              </div>
            </div>
          </details>

          <details class="ztu-acc" open>
            <summary class="ztu-acc__sum">Розмір і положення панелі</summary>
            <div class="ztu-acc__body">
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head">
                  <span>Ширина панелі</span>
                  <span class="ztu-studio__field-val" id="ztu-val-studio-width">410px</span>
                </div>
                <input type="range" class="ztu-studio__range" id="ztu-range-studio-width" min="340" max="520" step="10" value="410">
              </div>
              <div class="ztu-studio__field">
                <div class="ztu-studio__field-head"><span>Сторона відкриття</span></div>
                <div class="ztu-studio__chips" id="ztu-studio-side-chips">
                  <button type="button" class="ztu-studio__chip" data-sside="right" aria-pressed="true">Справа</button>
                  <button type="button" class="ztu-studio__chip" data-sside="left" aria-pressed="false">Зліва</button>
                </div>
              </div>
            </div>
          </details>
        </section>
      </div>
    `;

    document.body.append(backdrop, drawer);

    const toastEl = drawer.querySelector('#ztu-studio-toast');
    let toastTimer = 0;
    const showToast = (msg) => {
      toastEl.textContent = msg;
      toastEl.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
    };

    const getWorkingCustom = () => {
      const prefs = P.read();
      const active = T.buildActiveConfig(prefs);
      return {
        enabled: true,
        colors: { ...active.colors },
        fx: active.fx || 'none',
        fxSpeed: active.fxSpeed ?? 1.0,
        fxDensity: active.fxDensity ?? 100,
        glow: active.glow || 'none',
        neonIntensity: active.neonIntensity ?? 0,
        glass: active.glass || 0,
        cardOpacity: active.cardOpacity ?? 100,
        studioOpacity: active.studioOpacity ?? 82,
        studioBlur: active.studioBlur ?? 10,
        studioWidth: active.studioWidth || 410,
        studioSide: active.studioSide || 'right',
        studioDimBg: active.studioDimBg !== false,
        borderWidth: active.borderWidth || 1,
        uiMotion: active.uiMotion || 'smooth',
        radius: active.radius || 12,
        contentWidth: active.contentWidth || 0,
        fontScale: active.fontScale || 100,
        font: active.font || 'montserrat',
        bgImage: active.bgImage || '',
        bgDim: active.bgDim ?? 65,
        bgBlur: active.bgBlur || 0,
        bgSaturate: active.bgSaturate ?? 100,
        bgScale: active.bgScale || 100,
        bgVignette: active.bgVignette || 0,
        bgPos: active.bgPos || 'center center',
        bgPattern: active.bgPattern || 'none',
        bgColor1: active.bgColor1 || active.colors.accent,
        bgColor2: active.bgColor2 || active.colors.secondary,
        bgAngle: active.bgAngle ?? 145,
        bgPatternOpacity: active.bgPatternOpacity ?? 75
      };
    };

    const saveCustomPatch = (patch) => {
      const prefs = P.read();
      const cur = getWorkingCustom();
      const next = {
        ...cur,
        ...patch,
        colors: { ...cur.colors, ...(patch.colors || {}) },
        enabled: true
      };
      const uiPrefs = { ...(prefs.uiPrefs || {}) };
      if ('fxSpeed' in patch) uiPrefs.fxSpeed = next.fxSpeed;
      if ('fxDensity' in patch) uiPrefs.fxDensity = next.fxDensity;
      if ('contentWidth' in patch) uiPrefs.contentWidth = next.contentWidth;
      if ('fontScale' in patch) uiPrefs.fontScale = next.fontScale;
      P.save({ customTheme: next, fxOverride: null, uiPrefs });
    };

    let presetFilter = 'all';
    const presetSearch = drawer.querySelector('#ztu-preset-search');
    const presetFilterBtns = [...drawer.querySelectorAll('#ztu-preset-filters [data-pfilter]')];

    const renderPresets = () => {
      const prefs = P.read();
      const activePreset = prefs.customTheme?.enabled ? 'custom' : (prefs.theme || 'light');
      const gridBox = drawer.querySelector('#ztu-presets-grid');
      const savedHeading = drawer.querySelector('#ztu-saved-heading');
      const savedBox = drawer.querySelector('#ztu-presets-saved');
      const q = (presetSearch?.value || '').trim().toLowerCase();

      const makeCard = (preset) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ztu-preset-card' + (activePreset === preset.id ? ' is-active' : '');
        const fxLabel = preset.fx && preset.fx !== 'none'
          ? (FX_OPTIONS.find((f) => f.id === preset.fx)?.label || '')
          : '';
        btn.innerHTML = `
          <div class="ztu-preset-card__swatches">
            <span class="ztu-preset-card__dot" style="background:${preset.colors.canvas}"></span>
            <span class="ztu-preset-card__dot" style="background:${preset.colors.sidebarBg}"></span>
            <span class="ztu-preset-card__dot" style="background:${preset.colors.accent}"></span>
            <span class="ztu-preset-card__dot" style="background:${preset.colors.secondary}"></span>
            ${fxLabel ? `<span class="ztu-preset-card__fx">${fxLabel}</span>` : ''}
          </div>
          <div class="ztu-preset-card__name">${preset.name}</div>
        `;
        btn.addEventListener('click', () => {
          P.save({ theme: preset.id, customTheme: null, fxOverride: null });
          showToast(`Застосовано тему «${preset.name}»`);
        });
        return btn;
      };

      const filtered = presetFilter === 'saved'
        ? []
        : T.PRESETS.filter((p) => {
            if (q && !p.name.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) return false;
            if (presetFilter === 'anime') return p.category === 'anime';
            if (presetFilter === 'classic') return p.category === 'classic';
            if (presetFilter === 'dark') return p.mode === 'dark';
            if (presetFilter === 'light') return p.mode === 'light';
            return true;
          });

      gridBox.hidden = presetFilter === 'saved';
      gridBox.replaceChildren(...filtered.map(makeCard));

      const showSaved = presetFilter === 'all' || presetFilter === 'saved';
      savedHeading.hidden = !showSaved;
      savedBox.hidden = !showSaved;

      const saved = Array.isArray(prefs.savedThemes) ? prefs.savedThemes : [];
      savedBox.innerHTML = '';
      if (!saved.length) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size:0.78rem;color:var(--ztu-ink-secondary);padding:6px 2px;';
        empty.textContent = 'Поки немає збережених тем. Налаштуйте кольори у вкладці «Кольори» та збережіть!';
        savedBox.appendChild(empty);
      } else {
        saved.forEach((item, idx) => {
          if (q && !item.name.toLowerCase().includes(q)) return;
          const row = document.createElement('div');
          row.className = 'ztu-saved-item';
          const c = item.config?.colors || {};
          row.innerHTML = `
            <button type="button" class="ztu-saved-item__btn">
              <span class="ztu-preset-card__dot" style="background:${c.canvas || '#151E30'}"></span>
              <span class="ztu-preset-card__dot" style="background:${c.accent || '#7FA7FF'}"></span>
              <span>${item.name}</span>
            </button>
            <button type="button" class="ztu-saved-item__del" title="Видалити тему" aria-label="Видалити тему">×</button>
          `;
          row.querySelector('.ztu-saved-item__btn').addEventListener('click', () => {
            const clean = T.sanitizeCustomTheme({ ...item.config, enabled: true });
            if (clean) {
              P.save({ customTheme: clean, fxOverride: null });
              showToast(`Застосовано «${item.name}»`);
            }
          });
          row.querySelector('.ztu-saved-item__del').addEventListener('click', () => {
            const nextSaved = saved.filter((_, i) => i !== idx);
            P.save({ savedThemes: nextSaved });
          });
          savedBox.appendChild(row);
        });
      }
    };

    presetSearch.addEventListener('input', renderPresets);
    presetFilterBtns.forEach((b) => {
      b.addEventListener('click', () => {
        presetFilter = b.dataset.pfilter;
        presetFilterBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        renderPresets();
      });
    });

    // 1-click Quick Accent Swatches
    const quickAccentBox = drawer.querySelector('#ztu-quick-accents');
    QUICK_ACCENTS.forEach((sw) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ztu-accent-dot';
      dot.style.background = `linear-gradient(135deg, ${sw.hex} 0%, ${sw.sec} 100%)`;
      dot.title = `${sw.name} (${sw.hex})`;
      dot.setAttribute('aria-label', sw.name);
      dot.addEventListener('click', () => {
        saveCustomPatch({ colors: { accent: sw.hex, secondary: sw.sec, badgeFlow: sw.hex, badgeLecture: sw.hex, badgeLab: sw.sec } });
        showToast(`Акцент: ${sw.name}`);
      });
      quickAccentBox.appendChild(dot);
    });

    const colorGroupBoxes = {
      base: drawer.querySelector('#ztu-colors-base'),
      text: drawer.querySelector('#ztu-colors-text'),
      badges: drawer.querySelector('#ztu-colors-badges')
    };
    const colorInputs = {};
    COLOR_FIELDS.forEach((f) => {
      const row = document.createElement('div');
      row.className = 'ztu-color-row';
      row.innerHTML = `
        <span class="ztu-color-row__label">${f.label}</span>
        <div class="ztu-color-row__controls">
          <input type="text" class="ztu-color-row__hex" maxlength="7" aria-label="${f.label} HEX">
          <input type="color" class="ztu-color-row__picker" aria-label="${f.label}">
        </div>
      `;
      const hexInp = row.querySelector('.ztu-color-row__hex');
      const pickInp = row.querySelector('.ztu-color-row__picker');
      colorInputs[f.key] = { hexInp, pickInp };

      pickInp.addEventListener('input', () => {
        const val = pickInp.value.toUpperCase();
        hexInp.value = val;
        saveCustomPatch({ colors: { [f.key]: val } });
      });

      hexInp.addEventListener('change', () => {
        const val = T.normalizeHex(hexInp.value, pickInp.value);
        hexInp.value = val;
        pickInp.value = val;
        saveCustomPatch({ colors: { [f.key]: val } });
      });

      (colorGroupBoxes[f.group] || colorGroupBoxes.base).appendChild(row);
    });

    // Populate FX chips, Glow chips, Font select
    const fxBox = drawer.querySelector('#ztu-fx-chips');
    FX_OPTIONS.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ztu-studio__chip';
      btn.dataset.fx = opt.id;
      btn.textContent = opt.label;
      btn.addEventListener('click', () => saveCustomPatch({ fx: opt.id }));
      fxBox.appendChild(btn);
    });

    const glowBox = drawer.querySelector('#ztu-glow-chips');
    GLOW_OPTIONS.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ztu-studio__chip';
      btn.dataset.glow = opt.id;
      btn.textContent = opt.label;
      btn.addEventListener('click', () => saveCustomPatch({ glow: opt.id, neonIntensity: opt.intensity }));
      glowBox.appendChild(btn);
    });

    const rangeFxSpeed = drawer.querySelector('#ztu-range-fxspeed');
    const valFxSpeed = drawer.querySelector('#ztu-val-fxspeed');
    rangeFxSpeed.addEventListener('input', () => {
      const v = Number(rangeFxSpeed.value);
      valFxSpeed.textContent = `${v.toFixed(1)}x`;
      saveCustomPatch({ fxSpeed: v });
    });

    const rangeFxDensity = drawer.querySelector('#ztu-range-fxdensity');
    const valFxDensity = drawer.querySelector('#ztu-val-fxdensity');
    rangeFxDensity.addEventListener('input', () => {
      const v = Number(rangeFxDensity.value);
      valFxDensity.textContent = `${v}%`;
      saveCustomPatch({ fxDensity: v });
    });

    const rangeNeon = drawer.querySelector('#ztu-range-neon');
    const valNeon = drawer.querySelector('#ztu-val-neon');
    rangeNeon.addEventListener('input', () => {
      const v = Number(rangeNeon.value);
      valNeon.textContent = `${v}%`;
      const glow = v >= 60 ? 'vibrant' : (v > 0 ? 'subtle' : 'none');
      saveCustomPatch({ neonIntensity: v, glow });
    });

    const timeFmtBox = drawer.querySelector('#ztu-timefmt-chips');
    timeFmtBox.querySelectorAll('[data-timefmt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prefs = P.read();
        P.save({ uiPrefs: { ...(prefs.uiPrefs || {}), timeFormat: btn.dataset.timefmt } });
      });
    });

    const fontSelect = drawer.querySelector('#ztu-select-font');
    Object.values(T.FONTS).forEach((f) => {
      const opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.name;
      fontSelect.appendChild(opt);
    });
    fontSelect.addEventListener('change', () => saveCustomPatch({ font: fontSelect.value }));

    const rangeGlass = drawer.querySelector('#ztu-range-glass');
    const valGlass = drawer.querySelector('#ztu-val-glass');
    rangeGlass.addEventListener('input', () => {
      valGlass.textContent = `${rangeGlass.value}px`;
      saveCustomPatch({ glass: Number(rangeGlass.value) });
    });

    const rangeOpacity = drawer.querySelector('#ztu-range-opacity');
    const valOpacity = drawer.querySelector('#ztu-val-opacity');
    rangeOpacity.addEventListener('input', () => {
      valOpacity.textContent = `${rangeOpacity.value}%`;
      saveCustomPatch({ cardOpacity: Number(rangeOpacity.value) });
    });

    const rangeStudioOpacity = drawer.querySelector('#ztu-range-studio-opacity');
    const valStudioOpacity = drawer.querySelector('#ztu-val-studio-opacity');
    rangeStudioOpacity.addEventListener('input', () => {
      valStudioOpacity.textContent = `${rangeStudioOpacity.value}%`;
      saveCustomPatch({ studioOpacity: Number(rangeStudioOpacity.value) });
    });

    const rangeStudioBlur = drawer.querySelector('#ztu-range-studio-blur');
    const valStudioBlur = drawer.querySelector('#ztu-val-studio-blur');
    rangeStudioBlur.addEventListener('input', () => {
      valStudioBlur.textContent = `${rangeStudioBlur.value}px`;
      saveCustomPatch({ studioBlur: Number(rangeStudioBlur.value) });
    });

    const rangeStudioWidth = drawer.querySelector('#ztu-range-studio-width');
    const valStudioWidth = drawer.querySelector('#ztu-val-studio-width');
    rangeStudioWidth.addEventListener('input', () => {
      valStudioWidth.textContent = `${rangeStudioWidth.value}px`;
      saveCustomPatch({ studioWidth: Number(rangeStudioWidth.value) });
    });

    const studioSideBox = drawer.querySelector('#ztu-studio-side-chips');
    studioSideBox.querySelectorAll('[data-sside]').forEach((b) => {
      b.addEventListener('click', () => saveCustomPatch({ studioSide: b.dataset.sside }));
    });

    const studioDimBox = drawer.querySelector('#ztu-studio-dim-chips');
    studioDimBox.querySelectorAll('[data-sdim]').forEach((b) => {
      b.addEventListener('click', () => saveCustomPatch({ studioDimBg: b.dataset.sdim === 'true' }));
    });

    drawer.querySelectorAll('#ztu-studio-presets [data-spreset]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = b.dataset.spreset;
        if (p === 'crystal') saveCustomPatch({ studioOpacity: 35, studioBlur: 4, studioDimBg: false });
        else if (p === 'frosted') saveCustomPatch({ studioOpacity: 70, studioBlur: 14, studioDimBg: true });
        else saveCustomPatch({ studioOpacity: 100, studioBlur: 0, studioDimBg: true });
      });
    });

    const borderWBox = drawer.querySelector('#ztu-borderw-chips');
    borderWBox.querySelectorAll('[data-borderw]').forEach((b) => {
      b.addEventListener('click', () => saveCustomPatch({ borderWidth: Number(b.dataset.borderw) }));
    });

    const motionBox = drawer.querySelector('#ztu-motion-chips');
    motionBox.querySelectorAll('[data-motion]').forEach((b) => {
      b.addEventListener('click', () => saveCustomPatch({ uiMotion: b.dataset.motion }));
    });

    const rangeRadius = drawer.querySelector('#ztu-range-radius');
    const valRadius = drawer.querySelector('#ztu-val-radius');
    rangeRadius.addEventListener('input', () => {
      valRadius.textContent = `${rangeRadius.value}px`;
      saveCustomPatch({ radius: Number(rangeRadius.value) });
    });

    const rangeWidth = drawer.querySelector('#ztu-range-width');
    const valWidth = drawer.querySelector('#ztu-val-width');
    rangeWidth.addEventListener('input', () => {
      const v = Number(rangeWidth.value);
      valWidth.textContent = v >= 2600 ? 'Повна ширина (100%)' : `${v}px`;
      saveCustomPatch({ contentWidth: v });
    });

    const rangeFontScale = drawer.querySelector('#ztu-range-fontscale');
    const valFontScale = drawer.querySelector('#ztu-val-fontscale');
    rangeFontScale.addEventListener('input', () => {
      const v = Number(rangeFontScale.value);
      valFontScale.textContent = `${v}%`;
      saveCustomPatch({ fontScale: v });
    });

    const bgUrlInput = drawer.querySelector('#ztu-bg-url');
    const bgFileInput = drawer.querySelector('#ztu-bg-file');
    const bgPatternBox = drawer.querySelector('#ztu-bgpattern-chips');
    const bgSwatchesBox = drawer.querySelector('#ztu-bg-swatches');
    const bgC1Hex = drawer.querySelector('#ztu-bgc1-hex');
    const bgC1Pick = drawer.querySelector('#ztu-bgc1-pick');
    const bgC2Hex = drawer.querySelector('#ztu-bgc2-hex');
    const bgC2Pick = drawer.querySelector('#ztu-bgc2-pick');
    const rangeBgAngle = drawer.querySelector('#ztu-range-bgangle');
    const valBgAngle = drawer.querySelector('#ztu-val-bgangle');
    const rangeBgPop = drawer.querySelector('#ztu-range-bgpop');
    const valBgPop = drawer.querySelector('#ztu-val-bgpop');
    const bgPosBox = drawer.querySelector('#ztu-bgpos-chips');

    const ensurePatternVisible = () => {
      const cur = getWorkingCustom();
      return cur.bgPattern === 'none' ? 'gradient' : cur.bgPattern;
    };

    QUICK_ACCENTS.forEach((sw) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ztu-accent-dot';
      dot.style.background = `linear-gradient(135deg, ${sw.hex} 0%, ${sw.sec} 100%)`;
      dot.title = `Фон: ${sw.name}`;
      dot.setAttribute('aria-label', `Фон ${sw.name}`);
      dot.addEventListener('click', () => {
        saveCustomPatch({ bgImage: '', bgPattern: ensurePatternVisible(), bgColor1: sw.hex, bgColor2: sw.sec });
        showToast(`Кольори фону: ${sw.name}`);
      });
      bgSwatchesBox.appendChild(dot);
    });

    bgC1Pick.addEventListener('input', () => {
      const val = bgC1Pick.value.toUpperCase();
      bgC1Hex.value = val;
      saveCustomPatch({ bgImage: '', bgPattern: ensurePatternVisible(), bgColor1: val });
    });
    bgC1Hex.addEventListener('change', () => {
      const val = T.normalizeHex(bgC1Hex.value, bgC1Pick.value);
      bgC1Hex.value = val;
      bgC1Pick.value = val;
      saveCustomPatch({ bgImage: '', bgPattern: ensurePatternVisible(), bgColor1: val });
    });
    bgC2Pick.addEventListener('input', () => {
      const val = bgC2Pick.value.toUpperCase();
      bgC2Hex.value = val;
      saveCustomPatch({ bgImage: '', bgPattern: ensurePatternVisible(), bgColor2: val });
    });
    bgC2Hex.addEventListener('change', () => {
      const val = T.normalizeHex(bgC2Hex.value, bgC2Pick.value);
      bgC2Hex.value = val;
      bgC2Pick.value = val;
      saveCustomPatch({ bgImage: '', bgPattern: ensurePatternVisible(), bgColor2: val });
    });
    rangeBgAngle.addEventListener('input', () => {
      valBgAngle.textContent = `${rangeBgAngle.value}°`;
      saveCustomPatch({ bgImage: '', bgPattern: ensurePatternVisible(), bgAngle: Number(rangeBgAngle.value) });
    });
    rangeBgPop.addEventListener('input', () => {
      valBgPop.textContent = `${rangeBgPop.value}%`;
      saveCustomPatch({ bgPatternOpacity: Number(rangeBgPop.value) });
    });
    const rangeBgDim = drawer.querySelector('#ztu-range-bgdim');
    const valBgDim = drawer.querySelector('#ztu-val-bgdim');
    const rangeBgBlur = drawer.querySelector('#ztu-range-bgblur');
    const valBgBlur = drawer.querySelector('#ztu-val-bgblur');
    const rangeBgSat = drawer.querySelector('#ztu-range-bgsat');
    const valBgSat = drawer.querySelector('#ztu-val-bgsat');
    const rangeBgScale = drawer.querySelector('#ztu-range-bgscale');
    const valBgScale = drawer.querySelector('#ztu-val-bgscale');
    const rangeBgVig = drawer.querySelector('#ztu-range-bgvig');
    const valBgVig = drawer.querySelector('#ztu-val-bgvig');

    bgPatternBox.querySelectorAll('[data-bgpattern]').forEach((b) => {
      b.addEventListener('click', () => saveCustomPatch({ bgPattern: b.dataset.bgpattern, bgImage: '' }));
    });
    bgPosBox.querySelectorAll('[data-bgpos]').forEach((b) => {
      b.addEventListener('click', () => saveCustomPatch({ bgPos: b.dataset.bgpos }));
    });
    rangeBgDim.addEventListener('input', () => {
      valBgDim.textContent = `${rangeBgDim.value}%`;
      saveCustomPatch({ bgDim: Number(rangeBgDim.value) });
    });
    rangeBgBlur.addEventListener('input', () => {
      valBgBlur.textContent = `${rangeBgBlur.value}px`;
      saveCustomPatch({ bgBlur: Number(rangeBgBlur.value) });
    });
    rangeBgSat.addEventListener('input', () => {
      valBgSat.textContent = `${rangeBgSat.value}%`;
      saveCustomPatch({ bgSaturate: Number(rangeBgSat.value) });
    });
    rangeBgScale.addEventListener('input', () => {
      valBgScale.textContent = `${rangeBgScale.value}%`;
      saveCustomPatch({ bgScale: Number(rangeBgScale.value) });
    });
    rangeBgVig.addEventListener('input', () => {
      valBgVig.textContent = `${rangeBgVig.value}%`;
      saveCustomPatch({ bgVignette: Number(rangeBgVig.value) });
    });

    drawer.querySelector('#ztu-upload-bg').addEventListener('click', () => bgFileInput.click());
    bgFileInput.addEventListener('change', () => {
      const file = bgFileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const maxW = 2560;
            const maxH = 1440;
            const scale = Math.min(1, maxW / img.width, maxH / img.height);
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * scale));
            c.height = Math.max(1, Math.round(img.height * scale));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            let dataUrl = c.toDataURL('image/webp', 0.90);
            if (!dataUrl.startsWith('data:image/webp')) {
              dataUrl = c.toDataURL('image/jpeg', 0.90);
            }
            saveCustomPatch({ bgImage: dataUrl, glass: Math.max(getWorkingCustom().glass, 8) });
            showToast(`Шпалери «${file.name}» застосовано!`);
          } catch {
            showToast('Не вдалося обробити зображення');
          }
        };
        img.onerror = () => showToast('Файл не є коректним зображенням');
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
      bgFileInput.value = '';
    });

    drawer.querySelector('#ztu-apply-bg').addEventListener('click', () => {
      const raw = bgUrlInput.value.trim();
      if (!raw) {
        saveCustomPatch({ bgImage: '' });
        showToast('Фон прибрано');
        return;
      }
      if (!/^(https?:\/\/|data:image\/)/i.test(raw)) {
        showToast('Введіть коректне посилання https://... або завантажте файл з ПК');
        return;
      }
      showToast('Перевіряю зображення...');
      const probe = new Image();
      probe.onload = () => {
        saveCustomPatch({ bgImage: raw, glass: Math.max(getWorkingCustom().glass, 8) });
        showToast('Фон застосовано!');
      };
      probe.onerror = () => {
        showToast('Це не пряме посилання на картинку (.jpg/.png/.webp). Натисніть ПКМ по зображенню → «Копіювати адресу зображення» або завантажте файл з ПК.');
      };
      probe.src = raw;
    });
    drawer.querySelector('#ztu-clear-bg').addEventListener('click', () => {
      bgUrlInput.value = '';
      saveCustomPatch({ bgImage: '' });
      showToast('Фон прибрано');
    });

    // Random harmonious palettes
    drawer.querySelector('#ztu-rand-dark').addEventListener('click', () => {
      saveCustomPatch({ colors: T.generateHarmoniousPalette(true) });
      showToast('Згенеровано темну палітру');
    });
    drawer.querySelector('#ztu-rand-light').addEventListener('click', () => {
      saveCustomPatch({ colors: T.generateHarmoniousPalette(false) });
      showToast('Згенеровано світлу палітру');
    });

    // Save custom preset
    drawer.querySelector('#ztu-save-preset-btn').addEventListener('click', () => {
      const nameInp = drawer.querySelector('#ztu-save-name');
      const name = (nameInp.value || '').trim() || `Моя тема ${new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}`;
      const prefs = P.read();
      const saved = Array.isArray(prefs.savedThemes) ? prefs.savedThemes.slice() : [];
      saved.unshift({ name, config: getWorkingCustom() });
      if (saved.length > 20) saved.length = 20;
      P.save({ savedThemes: saved });
      nameInp.value = '';
      showToast(`Пресет «${name}» збережено!`);
    });

    // Reset custom overrides
    drawer.querySelector('#ztu-reset-custom').addEventListener('click', () => {
      P.save({ customTheme: null, fxOverride: null });
      showToast('Кольори скинуто до базового пресету');
    });

    // JSON Export / Import
    const jsonBox = drawer.querySelector('#ztu-json-io');
    drawer.querySelector('#ztu-export-json').addEventListener('click', () => {
      const payload = JSON.stringify(getWorkingCustom(), null, 2);
      jsonBox.value = payload;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(payload).catch(() => {});
      }
      showToast('JSON теми скопійовано в буфер обміну!');
    });
    drawer.querySelector('#ztu-import-json').addEventListener('click', () => {
      try {
        const parsed = JSON.parse(jsonBox.value);
        const clean = T.sanitizeCustomTheme({ ...parsed, enabled: true });
        if (!clean) throw new Error('Invalid');
        P.save({ customTheme: clean, fxOverride: null });
        showToast('Тему успішно імпортовано!');
      } catch {
        showToast('Помилка JSON: перевірте формат теми');
      }
    });

    const syncControls = () => {
      const cfg = T.buildActiveConfig(P.read());
      COLOR_FIELDS.forEach((f) => {
        const val = T.normalizeHex(cfg.colors[f.key], '#224A98');
        colorInputs[f.key].hexInp.value = val;
        colorInputs[f.key].pickInp.value = val;
      });

      const ratio = T.contrastRatio(cfg.colors.ink, cfg.colors.surface);
      const badge = drawer.querySelector('#ztu-contrast-badge');
      badge.textContent = `Контраст: ${ratio.toFixed(1)}:1 ${ratio >= 7 ? 'AAA' : (ratio >= 4.5 ? 'AA' : 'Низький')}`;
      badge.className = 'ztu-contrast-badge ' + (ratio >= 4.5 ? 'is-good' : (ratio >= 3 ? 'is-warn' : 'is-bad'));

      fxBox.querySelectorAll('[data-fx]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fx === (cfg.fx || 'none'))));
      glowBox.querySelectorAll('[data-glow]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.glow === (cfg.glow || 'none'))));

      rangeFxSpeed.value = String(cfg.fxSpeed ?? 1.0);
      valFxSpeed.textContent = `${(cfg.fxSpeed ?? 1.0).toFixed(1)}x`;
      rangeFxDensity.value = String(cfg.fxDensity ?? 100);
      valFxDensity.textContent = `${cfg.fxDensity ?? 100}%`;
      rangeNeon.value = String(cfg.neonIntensity ?? 0);
      valNeon.textContent = `${cfg.neonIntensity ?? 0}%`;

      rangeGlass.value = String(cfg.glass || 0);
      valGlass.textContent = `${cfg.glass || 0}px`;
      rangeOpacity.value = String(cfg.cardOpacity ?? 100);
      valOpacity.textContent = `${cfg.cardOpacity ?? 100}%`;
      rangeStudioOpacity.value = String(cfg.studioOpacity ?? 82);
      valStudioOpacity.textContent = `${cfg.studioOpacity ?? 82}%`;
      rangeStudioBlur.value = String(cfg.studioBlur ?? 10);
      valStudioBlur.textContent = `${cfg.studioBlur ?? 10}px`;
      rangeStudioWidth.value = String(cfg.studioWidth || 410);
      valStudioWidth.textContent = `${cfg.studioWidth || 410}px`;
      drawer.classList.toggle('is-left', cfg.studioSide === 'left');
      studioSideBox.querySelectorAll('[data-sside]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sside === (cfg.studioSide || 'right'))));
      studioDimBox.querySelectorAll('[data-sdim]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.sdim === 'true') === (cfg.studioDimBg !== false))));
      borderWBox.querySelectorAll('[data-borderw]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.borderw) === (cfg.borderWidth || 1))));
      motionBox.querySelectorAll('[data-motion]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.motion === (cfg.uiMotion || 'smooth'))));
      rangeRadius.value = String(cfg.radius || 12);
      valRadius.textContent = `${cfg.radius || 12}px`;

      const wVal = cfg.contentWidth >= 1100 ? cfg.contentWidth : 1360;
      rangeWidth.value = String(wVal);
      valWidth.textContent = wVal >= 2600 ? 'Повна ширина (100%)' : `${wVal}px`;
      rangeFontScale.value = String(cfg.fontScale || 100);
      valFontScale.textContent = `${cfg.fontScale || 100}%`;

      const tFmt = P.read().uiPrefs?.timeFormat === 'stacked' ? 'stacked' : 'inline';
      timeFmtBox.querySelectorAll('[data-timefmt]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.timefmt === tFmt)));

      fontSelect.value = cfg.font || 'montserrat';
      if (cfg.bgImage && cfg.bgImage.startsWith('data:image/')) {
        bgUrlInput.value = '';
        bgUrlInput.placeholder = 'Локальний файл застосовано (натисніть «Прибрати» щоб скинути)';
      } else {
        bgUrlInput.value = cfg.bgImage || '';
        bgUrlInput.placeholder = 'Пряме посилання (.jpg/.png/.webp) або завантажте файл';
      }
      rangeBgDim.value = String(cfg.bgDim ?? 65);
      valBgDim.textContent = `${cfg.bgDim ?? 65}%`;
      rangeBgBlur.value = String(cfg.bgBlur || 0);
      valBgBlur.textContent = `${cfg.bgBlur || 0}px`;
      rangeBgSat.value = String(cfg.bgSaturate ?? 100);
      valBgSat.textContent = `${cfg.bgSaturate ?? 100}%`;
      rangeBgScale.value = String(cfg.bgScale || 100);
      valBgScale.textContent = `${cfg.bgScale || 100}%`;
      rangeBgVig.value = String(cfg.bgVignette || 0);
      valBgVig.textContent = `${cfg.bgVignette || 0}%`;
      bgPatternBox.querySelectorAll('[data-bgpattern]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bgpattern === (cfg.bgPattern || 'none'))));
      bgPosBox.querySelectorAll('[data-bgpos]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bgpos === (cfg.bgPos || 'center center'))));
      const c1 = T.normalizeHex(cfg.bgColor1, cfg.colors.accent);
      const c2 = T.normalizeHex(cfg.bgColor2, cfg.colors.secondary);
      bgC1Hex.value = c1;
      bgC1Pick.value = c1;
      bgC2Hex.value = c2;
      bgC2Pick.value = c2;
      rangeBgAngle.value = String(cfg.bgAngle ?? 145);
      valBgAngle.textContent = `${cfg.bgAngle ?? 145}°`;
      rangeBgPop.value = String(cfg.bgPatternOpacity ?? 75);
      valBgPop.textContent = `${cfg.bgPatternOpacity ?? 75}%`;

      renderPresets();
      fxEngine.sync();
    };

    // Tab switching
    const tabs = [...drawer.querySelectorAll('.ztu-studio__tab')];
    const panels = [...drawer.querySelectorAll('.ztu-studio__panel')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === target)));
        panels.forEach((p) => { p.hidden = p.dataset.panel !== target; });
      });
    });

    const setOpen = (open) => {
      if (open) syncControls();
      drawer.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
    };

    drawer.querySelector('.ztu-studio__close').addEventListener('click', () => setOpen(false));
    backdrop.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    });
    document.addEventListener('ztu:prefs-changed', () => {
      if (drawer.classList.contains('is-open')) syncControls();
      else fxEngine.sync();
    });

    window.__ZTU_STUDIO__ = {
      open: () => setOpen(true),
      close: () => setOpen(false),
      toggle: () => setOpen(!drawer.classList.contains('is-open'))
    };

    // Allow popup to open the live Studio directly on the active cabinet tab
    const api = typeof browser !== 'undefined' && browser.runtime ? browser : (typeof chrome !== 'undefined' && chrome.runtime ? chrome : null);
    if (api?.runtime?.onMessage) {
      api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (msg?.type === 'ztu:open-studio') {
          setOpen(true);
          try { sendResponse({ ok: true }); } catch {}
          return true;
        }
        return undefined;
      });
    }

    fxEngine.sync();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildStudio);
  } else {
    buildStudio();
  }
})();
