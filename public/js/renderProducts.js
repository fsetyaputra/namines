function makeSrcset(basePath, ext) {
  // basePath example: images/products/CAR.jpg
  const base = basePath.replace(/\.[^.]+$/, '');
  const sizes = [320, 640, 1024];
  return sizes
    .map(w => `${base}-${w}.${ext} ${w}w`)
    .join(', ');
}

function renderProducts() {
  Object.entries(PRODUCTS).forEach(([category, items]) => {
    const grid = document.querySelector(
      `.product-grid[data-content="${category}"]`
    );

    if (!grid) return;

    grid.innerHTML = items
      .map(
        product => {
          const webpSrcset = makeSrcset(product.image, 'webp');
          const jpgSrcset = makeSrcset(product.image, 'jpg');

          return `
        <div
          class="product-card"
          data-title="${product.title}"
          data-type="${product.type}"
          data-image="${product.image}"
          data-extra-image="${product.extraImage}"
          data-description="${product.description}"
          data-badge="${product.badge || ''}"
        >
          ${product.badge ? `<span class="product-badge product-badge--${(product.badge||'').toLowerCase().replace(/[^a-z0-9]+/g,'-')}" aria-hidden="true">${product.badge}</span>` : ''}

          <picture>
            <source type="image/webp" srcset="${webpSrcset}" sizes="(max-width: 600px) 50vw, 25vw">
            <img src="${product.image}" srcset="${jpgSrcset}" alt="${product.title}" loading="lazy" decoding="async">
          </picture>
          <h4>${product.title}</h4>
          <p>${product.type}</p>
        </div>
      `;
        }
      )
      .join("");
  });
}
