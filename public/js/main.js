document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Mobile nav ---------- */
  const nav = document.getElementById('siteNav');
  const toggle = document.getElementById('navToggle');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });

    // Close the mobile menu after tapping a link
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  /* ---------- Calendar popup ---------- */
  // Two booking calendars: English (Google) and French (Calendly).
  const CAL_URLS = {
    en: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1N0hqLZzUhGglp7uledSaSn9poeD5KJ6XHDVAieU_MRovEV6Uv0-qJ_p8p5BzOTENFBkYS66HZ?gv=true',
    fr: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ2Qexlh5FsGz01x_fCspDZkkrpTLSwbh1gOSS4Z50QtlyxY76CYd94M8ouaxtDgH572ubCqXR2M?gv=true',
  };
  const bookTriggers = document.querySelectorAll('[data-book]');

  if (bookTriggers.length) {
    // Build the modal once, lazily wire the iframe on first open.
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
    let currentLang = null;
    let lastFocused = null;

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

    bookTriggers.forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
      });
    });

    overlay.addEventListener('click', (e) => {
      if (e.target.hasAttribute('data-cal-close')) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
    });
  }

  /* ---------- Video: nudge autoplay + lazy-load below-the-fold ---------- */
  // Some browsers ignore the autoplay attribute; nudge muted playback on load.
  document.querySelectorAll('[data-autoplay-video]').forEach((vid) => {
    const tryPlay = () => {
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => { /* autoplay blocked; ignore */ });
    };
    if (vid.readyState >= 2) tryPlay();
    vid.addEventListener('canplay', tryPlay, { once: true });
  });

  // Lazy videos: only fetch + play once they scroll near the viewport.
  const lazyVideos = document.querySelectorAll('[data-lazy-video]');
  if (lazyVideos.length) {
    const load = (vid) => {
      const source = vid.querySelector('source[data-src]');
      if (source && !source.src) {
        source.src = source.dataset.src;
        vid.load();
      }
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            load(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '200px 0px' });
      lazyVideos.forEach((v) => io.observe(v));
    } else {
      lazyVideos.forEach(load);
    }
  }

  /* ---------- Motion layer ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;

  // Expand / collapse (progressive disclosure) for install cards + flow steps
  document.querySelectorAll('.exp-head').forEach((btn) => {
    btn.addEventListener('click', () => {
      const exp = btn.closest('.exp');
      if (!exp) return;
      const open = exp.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // Hero entrance (.loaded) is flipped by the inline head script so it works
  // even if this file fails to load.

  // Scroll progress bar + nav condense
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  const siteNav = document.getElementById('siteNav');
  let scrollTicking = false;
  const updateScroll = () => {
    scrollTicking = false;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? h.scrollTop / max : 0) + ')';
    if (siteNav) siteNav.classList.toggle('scrolled', window.scrollY > 40);
  };
  const onScroll = () => {
    if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateScroll); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScroll();

  // Scroll reveal (+ connected-flow groups)
  const revealEls = Array.from(document.querySelectorAll(
    '.section-head, #problem .problem-grid > div, .install-card, .install-note, .timeline-card, .invest-copy, .price-card, .whyus-title, .whyus-lead, .whyus-panel, .faq-item, .cta-card'
  ));
  revealEls.forEach((el) => {
    el.classList.add('reveal');
    const idx = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.transitionDelay = Math.min(idx, 5) * 0.07 + 's';
  });
  const flowGroups = Array.from(document.querySelectorAll('.flow-rows'));

  if ('IntersectionObserver' in window) {
    const revealIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => revealIO.observe(el));
    flowGroups.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
    flowGroups.forEach((el) => el.classList.add('is-in'));
  }

  // Price count-up
  const amountEl = document.querySelector('.price-row .amount');
  const priceCard = document.querySelector('.price-card');
  if (amountEl && priceCard && 'IntersectionObserver' in window) {
    const target = parseInt(amountEl.textContent.replace(/[^0-9]/g, ''), 10) || 0;
    const countIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        if (reduce) { amountEl.textContent = target.toLocaleString('en-US'); return; }
        const dur = 1300;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          amountEl.textContent = Math.round(target * eased).toLocaleString('en-US');
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.35 });
    countIO.observe(priceCard);
  }

  // Magnetic buttons
  if (!reduce && canHover) {
    document.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (ev) => {
        const r = btn.getBoundingClientRect();
        const mx = ev.clientX - (r.left + r.width / 2);
        const my = ev.clientY - (r.top + r.height / 2);
        btn.style.transform = 'translate(' + (mx * 0.18).toFixed(1) + 'px,' + (my * 0.3).toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }
});
