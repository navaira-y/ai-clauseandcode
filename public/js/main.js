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
      <div class="cal-modal-dialog" role="dialog" aria-modal="true" aria-label="Book a call to scope it">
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
      frame.title = lang === 'fr' ? 'Réserver un appel de cadrage avec Clause & Code' : 'Book a call to scope it with Clause & Code';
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
