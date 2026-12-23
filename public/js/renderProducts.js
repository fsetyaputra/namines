// Global map to store full product data for modal access
window.PRODUCT_DATA_MAP = {};

// Generate responsive image srcset
function makeSrcset(basePath, ext) {
  const base = basePath.replace(/\.[^.]+$/, '');
  const sizes = [320, 640, 1024];
  return sizes.map(w => `${base}-${w}.${ext} ${w}w`).join(', ');
}

// Helper to create product card HTML
function createProductCard(product) {
  const image = product.images && product.images.length > 0 ? product.images[0] : '';
  const webpSrcset = makeSrcset(image, 'webp');
  const jpgSrcset = makeSrcset(image, 'jpg');
  
  // Store full product data in global map
  window.PRODUCT_DATA_MAP[product.id] = product;

  return `
    <div
      class="product-card"
      data-product-id="${product.id}"
      data-title="${product.title}"
      data-type="${product.type}"
      data-image="${image}"
      data-description="${product.description}"
      data-badge="${product.badge || ''}"
      data-ingredients="${product.ingredients || ''}"
    >
      ${product.badge ? `<span class="product-badge product-badge--${(product.badge||'').toLowerCase().replace(/[^a-z0-9]+/g,'-')}" aria-hidden="true">${product.badge}</span>` : ''}

      <picture>
        <source type="image/webp" srcset="${webpSrcset}" sizes="(max-width: 600px) 50vw, 25vw">
        <img src="${image}" srcset="${jpgSrcset}" alt="${product.title}" loading="lazy" decoding="async">
      </picture>
      <h4>${product.title}</h4>
      <p>${product.type}</p>
    </div>
  `;
}

function renderProducts() {
  // Render category grids
  Object.entries(PRODUCTS).forEach(([category, items]) => {
    const grid = document.querySelector(
      `.product-grid[data-content="${category}"]`
    );
    if (!grid) return;

    // Render items
    grid.innerHTML = items.filter(item => item.active !== false).map(createProductCard).join("");
  });

  // Render Featured tab: products that have a badge across categories
  const featuredGrid = document.querySelector('.product-grid[data-content="featured"]');
  if (featuredGrid) {
    const featuredItems = [];
    Object.values(PRODUCTS).forEach(list => list.forEach(p => { if (p.badge && p.active !== false) featuredItems.push(p); }));

    featuredGrid.innerHTML = featuredItems.map(createProductCard).join('');
  }
}

function renderSliders() {
  // Helper to create picture HTML for sliders
  const createSliderPictureHTML = (item) => {
    let pictureHtml = `<img src="${item.image}" alt="${item.title}" loading="lazy" />`;
    if (typeof makeSrcset === 'function') {
      const webpSrcset = makeSrcset(item.image, 'webp');
      const jpgSrcset = makeSrcset(item.image, 'jpg');
      pictureHtml = `<source type="image/webp" srcset="${webpSrcset}" sizes="(max-width: 768px) 90vw, 30vw"><img src="${item.image}" srcset="${jpgSrcset}" alt="${item.title}" loading="lazy" />`;
    }
    return pictureHtml;
  };

  // Helper to render a generic slider
  const renderSliderItems = (containerSelector, items, templateFn) => {
    const container = document.querySelector(containerSelector);
    if (!container || typeof items === 'undefined') return;
    container.innerHTML = items.filter(item => item.active !== false).map(templateFn).join('');
  };

  // Render Highlights
  if (typeof HIGHLIGHTS_ITEMS !== 'undefined') {
    renderSliderItems('.highlights-section .highlights-wrapper', HIGHLIGHTS_ITEMS, (item) => {
      const pictureHtml = createSliderPictureHTML(item);
      return `
      <div class="highlights-item" data-highlights-item>
        <picture>${pictureHtml}</picture>
        <div class="highlights-item__content">
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </div>
      </div>
    `;
    });
  }

  // Render Wholesale
  if (typeof WHOLESALE_ITEMS !== 'undefined') {
    renderSliderItems('.wholesale-section .wholesale-wrapper', WHOLESALE_ITEMS, (item) => {
      const pictureHtml = createSliderPictureHTML(item);
      return `
      <div class="wholesale-item" data-wholesale-item>
        <picture>${pictureHtml}</picture>
        <div class="wholesale-item__content">
          <h3>${item.title}</h3>
        </div>
      </div>
    `;
    });
  }
}
