document.addEventListener("DOMContentLoaded", () => {
  // When opened via file://, many browsers block fetch() for local files.
  // To avoid silent breakage, warn and dispatch `partials:loaded` so scripts can continue.
  if (location.protocol === 'file:') {
    console.warn('Partial includes are blocked when opening via file://. Run a local server (e.g., `python3 -m http.server 8000`) to load partials.');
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
      let src = el.dataset.include;
      
      // If serving from /public/ subdirectory, ensure path is correct
      if (location.pathname.includes('/public/') && !src.startsWith('/public/')) {
        src = '/public/' + src;
      }
      
      return fetch(src)
        .then(res => {
          if (!res.ok) throw new Error('Failed to load ' + src + ' (status ' + res.status + ')');
          return res.text();
        })
        .then(html => {
          el.innerHTML = html;
        })
        .catch(err => console.error('Include load error for', src, ':', err));
    })
  )
    .then(() => {
      window.dispatchEvent(new Event('partials:loaded'));
    })
    .catch(err => console.error('Include load error:', err));
});