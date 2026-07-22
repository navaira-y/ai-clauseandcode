# AI Ecosystem — ai.clauseandcode.com

Node/Express landing page. Content is locked (client-approved copy) — only design/layout should change.

## Run locally
```
npm install
npm start
```
Visit http://localhost:3000

## Structure
- `server.js` — Express server, serves /public and falls back to index.html
- `public/index.html` — the single-page site (all locked copy lives here)
- `public/css/style.css` — all styling, colors, layout (Clause & Code palette as CSS variables at the top)
- `public/js/main.js` — mobile nav toggle only

## TODO before deploy
- Swap the two placeholder robot images (hero + closing CTA) in `index.html` for the final assets — search "TEMP placeholder" in the file.
- Currently pointing at the live clauseandcode.com robot pngs as stand-ins so the page isn't blank.
- Wire the "Book an intro call" / "Send a message" buttons and the pricing CTA to real destinations (currently `href="#"` / `#contact`).

## Deploy (Hostinger, Node app, subdomain ai.clauseandcode.com)
1. Push this repo to GitHub (Clause-Code org).
2. In hPanel, create the subdomain `ai.clauseandcode.com`.
3. Use hPanel's Node.js app setup (or Git-based deploy) pointed at this repo, entry file `server.js`.
4. Set `PORT` env var if Hostinger requires a specific one (server already reads `process.env.PORT`).
