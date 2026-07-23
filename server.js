const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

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
