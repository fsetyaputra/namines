document.addEventListener("DOMContentLoaded", () => {
  // When opened via file://, many browsers block fetch() for local files.
  // To avoid silent breakage, warn and dispatch `partials:loaded` so scripts can continue.
  if (location.protocol === 'file:') {
    console.warn('Partial includes are blocked when opening via file://. Open `preview.html` or run a local server (e.g., `python3 -m http.server 8000`) to load partials.');
    window.dispatchEvent(new Event('partials:loaded'));
    return;
  }

  const includes = Array.from(document.querySelectorAll("[data-include]"));
  if (includes.length === 0) {
    window.dispatchEvent(new Event('partials:loaded'));
    return;
  }

  Promise.all(
    includes.map(el => {
      const src = el.dataset.include;
      return fetch(src)
        .then(res => {
          if (!res.ok) throw new Error('Failed to load ' + src);
          return res.text();
        })
        .then(html => {
          el.innerHTML = html;
        });
    })
  )
    .then(() => window.dispatchEvent(new Event('partials:loaded')))
    .catch(err => console.error('Include load error:', err));
});