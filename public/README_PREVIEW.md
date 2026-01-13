Previewing the site locally

- Quick preview (no server): open `preview.html` in your browser (it inlines all partials so scripts run from file://).
- Recommended (best): run a local server from the project root so `fetch()` works and partials load dynamically:

  python3 -m http.server 8000

  Then open http://localhost:8000/ in your browser.

Notes:
- `js/includes.js` will warn if you open `index.html` via `file://` due to browser fetch restrictions.
- Use `preview.html` for quick visual checks, or run the server for exact parity with production.

Image optimization:
- Run `npm install` then `npm run images` to generate responsive WebP and JPEG files in `images/` (sizes: 320, 640, 1024).
- After running the script, reload the site from a local server to verify `srcset`/WebP fallbacks are working.
