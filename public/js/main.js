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
  // The Google Calendar appointment schedule (same one used on /book-call/).
  const CAL_URL = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1N0hqLZzUhGglp7uledSaSn9poeD5KJ6XHDVAieU_MRovEV6Uv0-qJ_p8p5BzOTENFBkYS66HZ?gv=true';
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
        <div class="cal-modal-body"></div>
      </div>`;
    document.body.appendChild(overlay);

    const body = overlay.querySelector('.cal-modal-body');
    let loaded = false;
    let lastFocused = null;

    function openModal() {
      if (!loaded) {
        const frame = document.createElement('iframe');
        frame.src = CAL_URL;
        frame.title = 'Book an intro call with Clause & Code';
        frame.loading = 'eager';
        body.appendChild(frame);
        loaded = true;
      }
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
});
