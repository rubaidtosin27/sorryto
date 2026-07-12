/* =========================================================
   I'M SORRY — behaviour layer
   Sections: 1) setup  2) navigation  3) particles  4) audio
             5) confetti  6) image fallbacks  7) init
   ========================================================= */

(() => {
  'use strict';

  /* ---------- 1. SETUP ---------- */
  const deck        = document.getElementById('deck');
  const pages        = Array.from(document.querySelectorAll('.page'));
  const dotsWrap      = document.getElementById('dots');
  const prevBtn       = document.getElementById('prevBtn');
  const nextBtn       = document.getElementById('nextBtn');
  const progressFill  = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');
  const loader        = document.getElementById('loader');
  const bgm           = document.getElementById('bgm');
  const musicToggle    = document.getElementById('musicToggle');
  const answerButtons  = document.getElementById('answerButtons');
  const answerReveal   = document.getElementById('answerReveal');
  const answerImage    = document.getElementById('answerImage');
  const yesBtn         = document.getElementById('yesBtn');
  const noBtn          = document.getElementById('noBtn');

  const TOTAL = pages.length;
  let current = 0;
  let isAnimating = false;

  /* Build dot indicators */
  pages.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to page ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  /* ---------- 2. NAVIGATION ---------- */
  function render() {
    pages.forEach((page, i) => {
      page.classList.remove('is-active', 'is-prev');
      if (i === current) page.classList.add('is-active');
      else if (i < current) page.classList.add('is-prev');
    });

    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));

    progressFill.style.width = `${((current + 1) / TOTAL) * 100}%`;
    progressLabel.textContent = `${current + 1} / ${TOTAL}`;

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === TOTAL - 1;

    // Background colour / theme per page
    const page = pages[current];
    const bg = page.dataset.bgGrad || page.dataset.bg;
    document.body.style.background = bg;
    document.body.classList.toggle('theme-dark', current === TOTAL - 1);

    spawnPageParticles(page);
  }

  function goTo(index) {
    if (isAnimating || index === current || index < 0 || index >= TOTAL) return;
    isAnimating = true;
    current = index;
    render();
    window.setTimeout(() => { isAnimating = false; }, 500);
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  /* Swipe gesture support (touch + trackpad-ish pointer) */
  let touchStartX = 0, touchStartY = 0, touchTracking = false;

  deck.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchTracking = true;
  }, { passive: true });

  deck.addEventListener('touchend', (e) => {
    if (!touchTracking) return;
    touchTracking = false;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      dx < 0 ? next() : prev();
    }
  }, { passive: true });

  /* ---------- 3. AMBIENT PARTICLES ---------- */
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W, H, dpr;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = window.innerWidth * dpr;
    H = canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  let particles = [];
  let rafId = null;

  function makeParticle(type) {
    const w = window.innerWidth, h = window.innerHeight;
    const base = {
      x: Math.random() * w,
      y: h + 40 + Math.random() * 200,
      size: 10 + Math.random() * 14,
      speed: 0.4 + Math.random() * 0.6,
      drift: (Math.random() - 0.5) * 0.6,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      opacity: 0.4 + Math.random() * 0.5,
      type
    };
    if (type === 'starfield' || type === 'stars') {
      base.y = Math.random() * h;
      base.speed = 0;
      base.twinkle = Math.random() * Math.PI * 2;
    }
    return base;
  }

  function drawHeart(x, y, size, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath();
    const s = size / 20;
    ctx.moveTo(0, 6 * s);
    ctx.bezierCurveTo(-10 * s, -6 * s, -20 * s, 4 * s, 0, 18 * s);
    ctx.bezierCurveTo(20 * s, 4 * s, 10 * s, -6 * s, 0, 6 * s);
    ctx.fill();
    ctx.restore();
  }

  function drawPetal(x, y, size, rotation, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = 'rgba(216,170,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.5, size * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(x, y, size, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = '#fff8dc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - size, y); ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size); ctx.lineTo(x, y + size);
    ctx.stroke();
    ctx.restore();
  }

  function drawStar(p) {
    const twinkle = 0.5 + Math.sin(p.twinkle) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.3 + twinkle * 0.7;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size / 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const h = window.innerHeight;

    particles.forEach((p) => {
      if (p.type === 'starfield' || p.type === 'stars') {
        p.twinkle += 0.03;
        drawStar(p);
        return;
      }
      p.y -= p.speed;
      p.x += p.drift;
      p.rotation += p.rotSpeed;
      if (p.y < -40) p.y = h + 40;

      if (p.type === 'hearts' || p.type === 'glowhearts') drawHeart(p.x, p.y, p.size, p.opacity);
      else if (p.type === 'petals') drawPetal(p.x, p.y, p.size, p.rotation, p.opacity);
      else if (p.type === 'sparkle') drawSparkle(p.x, p.y, p.size / 3, p.opacity);
    });

    rafId = requestAnimationFrame(animate);
  }

  function spawnPageParticles(page) {
    const type = page.dataset.anim;
    let count = 16;
    if (type === 'starfield') count = 70;
    if (type === 'polaroids' || type === 'bloom') count = 10;

    particles = Array.from({ length: count }, () => makeParticle(
      type === 'starfield' ? 'starfield' : type === 'glowhearts' ? 'glowhearts' : type === 'petals' ? 'petals' : type === 'hearts' ? 'hearts' : 'sparkle'
    ));
  }

  spawnPageParticles(pages[0]);
  animate();

  /* ---------- 4. AUDIO ---------- */
  let userInteracted = false;
  let musicPlaying = false;

  function tryPlayMusic() {
    if (musicPlaying) return;
    const p = bgm.play();
    if (p && p.catch) {
      p.then(() => { musicPlaying = true; musicToggle.classList.remove('is-muted'); })
       .catch(() => { musicToggle.classList.add('is-muted'); });
    }
  }

  function firstInteractionHandler() {
    if (userInteracted) return;
    userInteracted = true;
    tryPlayMusic();
    window.removeEventListener('click', firstInteractionHandler);
    window.removeEventListener('touchstart', firstInteractionHandler);
  }
  window.addEventListener('click', firstInteractionHandler, { once: true });
  window.addEventListener('touchstart', firstInteractionHandler, { once: true });

  musicToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (musicPlaying) {
      bgm.pause();
      musicPlaying = false;
      musicToggle.classList.add('is-muted');
    } else {
      tryPlayMusic();
    }
  });

  /* ---------- 5. CONFETTI (final "Thank You" moment) ---------- */
  const confettiCanvas = document.getElementById('confetti');
  const cctx = confettiCanvas.getContext('2d');

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function burstConfetti() {
    const colors = ['#ffd6e8', '#ffe9c9', '#c9f7d9', '#cfe0ff', '#ffffff'];
    const pieces = Array.from({ length: 140 }, () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -12 - 4,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.3,
      gravity: 0.28 + Math.random() * 0.1,
      life: 0
    }));

    function step() {
      cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let alive = false;
      pieces.forEach((p) => {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.life++;
        if (p.y < confettiCanvas.height + 40) alive = true;

        cctx.save();
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rotation);
        cctx.globalAlpha = Math.max(0, 1 - p.life / 200);
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        cctx.restore();
      });
      if (alive) requestAnimationFrame(step);
      else cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
    step();
  }

  function revealAnswerImage(src, fallbackGlyph) {
    // Hide both buttons
    answerButtons.classList.add('is-hidden');

    // Reset any previous fallback state, then set the new image and fade it in
    answerReveal.classList.remove('show-fallback');
    answerImage.dataset.fallback = fallbackGlyph;
    answerImage.src = src;
    window.requestAnimationFrame(() => answerReveal.classList.add('is-visible'));
  }

  yesBtn.addEventListener('click', () => {
    revealAnswerImage('images/pic1.jpg', '🤍');
    burstConfetti();

    // Soften the music — a gentle emotional close
    if (musicPlaying) {
      const fade = window.setInterval(() => {
        if (bgm.volume > 0.08) bgm.volume = Math.max(0, bgm.volume - 0.08);
        else window.clearInterval(fade);
      }, 180);
    }

    // Deepen the starfield as a closing breath
    const finalPage = pages[TOTAL - 1];
    finalPage.style.transition = 'filter 1.6s ease';
    finalPage.style.filter = 'brightness(1.15)';
    window.setTimeout(() => { finalPage.style.filter = 'brightness(1)'; }, 1700);
  });

  noBtn.addEventListener('click', () => {
    revealAnswerImage('images/pic2.jpg', '🤝');
  });

  /* ---------- 6. IMAGE FALLBACKS ---------- */
  // If a placeholder image path hasn't been replaced yet, show a soft glyph instead
  // so the site still looks complete before real photos are added.
  document.querySelectorAll('.character-img').forEach((img) => {
    const wrap = img.closest('.character-wrap');
    const glyph = document.createElement('span');
    glyph.className = 'fallback-glyph';
    glyph.textContent = img.dataset.fallback || '🤍';
    wrap.appendChild(glyph);
    img.addEventListener('error', () => wrap.classList.add('show-fallback'));
  });

  document.querySelectorAll('.polaroid img').forEach((img) => {
    const card = img.closest('.polaroid');
    const glyph = document.createElement('div');
    glyph.className = 'polaroid-fallback';
    glyph.textContent = img.dataset.fallback || '📷';
    card.appendChild(glyph);
    img.addEventListener('error', () => card.classList.add('show-fallback'));
  });

  // Answer reveal image (pic1.jpg / pic2.jpg) — same graceful fallback pattern
  (() => {
    const glyph = document.createElement('div');
    glyph.className = 'answer-reveal-fallback';
    answerReveal.appendChild(glyph);
    answerImage.addEventListener('error', () => {
      glyph.textContent = answerImage.dataset.fallback || '🤍';
      answerReveal.classList.add('show-fallback');
    });
  })();

  /* ---------- 7. INIT ---------- */
  render();

  window.addEventListener('load', () => {
    window.setTimeout(() => loader.classList.add('is-hidden'), 500);
  });
  // Fallback in case 'load' already fired
  if (document.readyState === 'complete') {
    window.setTimeout(() => loader.classList.add('is-hidden'), 500);
  }

})();