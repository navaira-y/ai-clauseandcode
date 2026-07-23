/* Lightweight i18n: English lives in the HTML; fr/ar come from /lang/*.json.
   Text nodes use [data-i18n]; markup-bearing nodes use [data-i18n-html]. */
(function () {
  var SUPPORTED = ['en', 'ar', 'fr'];
  var dicts = {};      // cached fetched dictionaries
  var items = [];      // { el, key, html, en }
  var cached = false;

  function cacheOriginals() {
    if (cached) return;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      items.push({ el: el, key: el.getAttribute('data-i18n'), html: false, en: el.textContent });
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      items.push({ el: el, key: el.getAttribute('data-i18n-html'), html: true, en: el.innerHTML });
    });
    cached = true;
  }

  function paint(lang, dict) {
    items.forEach(function (it) {
      var val = (lang === 'en') ? it.en : (dict && dict[it.key] != null ? dict[it.key] : it.en);
      if (it.html) it.el.innerHTML = val; else it.el.textContent = val;
    });
    var root = document.documentElement;
    root.lang = lang;
    root.dir = (lang === 'ar') ? 'rtl' : 'ltr';
    document.querySelectorAll('.lang-opt').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-lang') === lang);
    });
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  function setLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = 'en';
    cacheOriginals();
    if (lang === 'en') { paint('en'); return; }
    if (dicts[lang]) { paint(lang, dicts[lang]); return; }
    fetch('/lang/' + lang + '.json')
      .then(function (r) { return r.json(); })
      .then(function (d) { dicts[lang] = d; paint(lang, d); })
      .catch(function () { paint('en'); });
  }

  function init() {
    cacheOriginals();
    document.querySelectorAll('.lang-opt').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
    var lang = 'en';
    try { lang = localStorage.getItem('lang') || 'en'; } catch (e) {}
    var q = new URLSearchParams(location.search).get('lang');
    if (q && SUPPORTED.indexOf(q) !== -1) lang = q;
    setLang(lang);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
