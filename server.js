const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.disable('x-powered-by');

const CSP = [
  "default-src 'self'",
  "script-src 'self' https://calendar.google.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://calendar.google.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "media-src 'self'",
  "frame-src https://calendar.google.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  'upgrade-insecure-requests',
].join('; ');

app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', CSP);
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

// Serve everything in /public as static files (css, js, images).
// HTML must always revalidate so content changes show up immediately.
// Other assets (css/js/images/video) are versioned via ?v= query strings,
// so they can be cached for a while without going stale.
app.use(express.static(PUBLIC_DIR, {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
  },
}));

// Single landing page - everything lives on one scroll
app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// Fallback for unknown routes.
// Only page-style requests (no file extension) fall back to the landing page.
// A missing asset (has an extension, e.g. .css/.js/.mp4/.png) returns a real
// 404 instead of silently serving HTML — so broken links are easy to spot.
app.use((req, res) => {
  const hasExtension = path.extname(req.path) !== '';
  if (hasExtension) {
    res.status(404).type('txt').send('Not found');
    return;
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.status(404).sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Clause & Code site running on port ${PORT}`);
});
