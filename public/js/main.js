document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('siteNav');
  const toggle = document.getElementById('navToggle');

  // Scroll-aware nav: transparent at top, white capsule on scroll
  if (nav) {
    const SCROLL_THRESHOLD = 40;

    function updateNav() {
      if (window.scrollY > SCROLL_THRESHOLD) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }

    // Set initial state
    updateNav();

    window.addEventListener('scroll', updateNav, { passive: true });
  }

  // Mobile menu toggle
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });

    // Close the mobile menu after tapping a link
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => nav.classList.remove('open'));
    });
  }
});
