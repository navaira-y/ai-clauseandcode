const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve everything in /public as static files (css, js, images)
app.use(express.static(path.join(__dirname, 'public')));

// Single landing page - everything lives on one scroll
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Fallback: send unknown routes back to the landing page
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AI Ecosystem site running on port ${PORT}`);
});
