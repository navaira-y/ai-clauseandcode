document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Mobile nav ---------- */
  const navEl = document.getElementById('siteNav');
  const toggle = document.getElementById('navToggle');
  if (toggle && navEl) {
    toggle.addEventListener('click', () => navEl.classList.toggle('open'));
    navEl.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navEl.classList.remove('open'));
    });
  }

  /* ---------- Custom cursor + sparkle ---------- */
  const ring = document.getElementById('cursorRing');
  const canvas = document.getElementById('sparkleCanvas');
  const isTouch = window.matchMedia('(hover: none)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (ring && canvas && !isTouch && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    });

    let mx = -200, my = -200;
    const particles = [];
    const COLORS = ['#e3b037', '#2d6d8b', '#a5d8f3', '#f5d16a', '#194b67'];

    class Particle {
      constructor(x, y) {
        this.x = x; this.y = y;
        this.r = Math.random() * 3.2 + 1.4;
        this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.8 + 0.5;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 1.2;
        this.life = 1;
        this.decay = Math.random() * 0.028 + 0.018;
      }
      update() {
        this.x += this.vx; this.y += this.vy;
        this.vy += 0.06; // gravity
        this.life -= this.decay;
        this.r *= 0.97;
      }
      draw() {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    let lastSparkle = 0;
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      ring.style.transform = `translate(calc(${mx}px - 50%), calc(${my}px - 50%))`;
      const now = performance.now();
      if (now - lastSparkle > 38) {
        lastSparkle = now;
        if (Math.random() > 0.35) particles.push(new Particle(mx, my));
      }
    });

    document.addEventListener('mousedown', () => ring.classList.add('clicking'));
    document.addEventListener('mouseup', () => ring.classList.remove('clicking'));

    // Grow ring on interactive elements
    const interactiveSelector = 'a, button, [role="button"], summary, label, .pill-btn, .faq-item, .install-card, .whyus-pillar';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) ring.classList.add('hovered');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) ring.classList.remove('hovered');
    });

    function loop() {
      ctx.clearRect(0, 0, W, H);
      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) particles.splice(i, 1);
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------- Nav transparent → scrolled capsule ---------- */
  const siteNav = document.getElementById('siteNav');
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  let scrollTicking = false;
  const updateScroll = () => {
    scrollTicking = false;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? h.scrollTop / max : 0) + ')';
    if (siteNav) siteNav.classList.toggle('scrolled', window.scrollY > 50);
  };
  const onScroll = () => {
    if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateScroll); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScroll();

  /* ---------- Calendar popup ---------- */
  const CAL_URLS = {
    en: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1N0hqLZzUhGglp7uledSaSn9poeD5KJ6XHDVAieU_MRovEV6Uv0-qJ_p8p5BzOTENFBkYS66HZ?gv=true',
    fr: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1X8F0PDrwXFU7H_dHT1d9i7cr2IbkbH8V6vOHN6JgaExKUYm3GSOroiFaL1hpGk4laHeBTobbl?gv=true',
  };
  const bookTriggers = document.querySelectorAll('[data-book]');

  if (bookTriggers.length) {
    const overlay = document.createElement('div');
    overlay.className = 'cal-modal';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <div class="cal-modal-backdrop" data-cal-close></div>
      <div class="cal-modal-dialog" role="dialog" aria-modal="true" aria-label="Book an intro call">
        <button class="cal-modal-close" type="button" aria-label="Close" data-cal-close>&times;</button>
        <div class="cal-modal-langs" role="tablist" aria-label="Booking language">
          <span class="cal-langs-label">🌐 Choose your language</span>
          <div class="cal-lang-group">
            <button type="button" class="cal-lang is-active" data-lang="en" aria-selected="true">English</button>
            <button type="button" class="cal-lang" data-lang="fr" aria-selected="false">Français</button>
          </div>
        </div>
        <div class="cal-modal-body"></div>
      </div>`;
    document.body.appendChild(overlay);

    const body = overlay.querySelector('.cal-modal-body');
    const langBtns = overlay.querySelectorAll('.cal-lang');
    let currentLang = null, lastFocused = null;

    function showCalendar(lang) {
      if (lang === currentLang) return;
      currentLang = lang;
      body.innerHTML = '';
      const frame = document.createElement('iframe');
      frame.src = CAL_URLS[lang];
      frame.title = lang === 'fr' ? 'Réserver un appel avec Clause & Code' : 'Book an intro call with Clause & Code';
      frame.loading = 'eager';
      body.appendChild(frame);
      langBtns.forEach((b) => {
        const active = b.dataset.lang === lang;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }
    langBtns.forEach((b) => b.addEventListener('click', () => showCalendar(b.dataset.lang)));

    function openModal() {
      if (!currentLang) showCalendar('en');
      lastFocused = document.activeElement;
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const closeBtn = overlay.querySelector('.cal-modal-close');
      if (closeBtn) closeBtn.focus();
    }
    function closeModal() {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }
    bookTriggers.forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); openModal(); }));
    overlay.addEventListener('click', (e) => { if (e.target.hasAttribute('data-cal-close')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal(); });
  }

  /* ---------- Video autoplay nudge + lazy load ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;

  document.querySelectorAll('[data-autoplay-video]').forEach((vid) => {
    const tryPlay = () => {
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => { /* autoplay blocked */ });
    };
    if (vid.readyState >= 2) tryPlay();
    vid.addEventListener('canplay', tryPlay, { once: true });
  });

  // Lazy videos: only fetch + play once they scroll near the viewport
  const lazyVideos = document.querySelectorAll('[data-lazy-video]');
  if (lazyVideos.length) {
    const load = (vid) => {
      const source = vid.querySelector('source[data-src]');
      if (source && !source.src) { source.src = source.dataset.src; vid.load(); }
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { load(entry.target); obs.unobserve(entry.target); }
        });
      }, { rootMargin: '200px 0px' });
      lazyVideos.forEach((v) => io.observe(v));
    } else {
      lazyVideos.forEach(load);
    }
  }

  /* ---------- Expand / collapse install cards ---------- */
  document.querySelectorAll('.exp-head').forEach((btn) => {
    btn.addEventListener('click', () => {
      const exp = btn.closest('.exp');
      if (!exp) return;
      const open = exp.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = Array.from(document.querySelectorAll(
    '.section-head, #problem .problem-grid > div, .install-card, .install-note, .timeline-card, .whyus-pillar, .whyus-compare-strip, .faq-item, .cta-card'
  ));
  revealEls.forEach((el) => {
    el.classList.add('reveal');
    const idx = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.transitionDelay = Math.min(idx, 5) * 0.07 + 's';
  });

  if ('IntersectionObserver' in window) {
    const revealIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '600px 0px -8% 0px', threshold: 0.07 });
    revealEls.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

});
