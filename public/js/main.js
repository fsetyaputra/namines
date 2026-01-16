/* =========================
   UTILS
========================= */
function lockScroll() {
  document.body.classList.add("modal-open");
}

function unlockScroll() {
  document.body.classList.remove("modal-open");
}

function closeOnBackdrop(modal) {
  modal.addEventListener("click", e => {
    if (e.target === modal) {
      modal.style.display = "none";
      unlockScroll();
    }
  });
}

/* =========================
   TABS
========================= */
function initTabs() {
  const tabsContainer = document.querySelector('.tabs');
  if (!tabsContainer) return;

  const tabs = tabsContainer.querySelectorAll('.tab');
  const grids = document.querySelectorAll('.product-grid');

  // create sliding indicator if it's not already present
  let indicator = tabsContainer.querySelector('.tabs__indicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.className = 'tabs__indicator';
    tabsContainer.appendChild(indicator);
  }

  function updateIndicator(activeTab) {
    if (!activeTab) return;
    const tabRect = activeTab.getBoundingClientRect();
    const containerRect = tabsContainer.getBoundingClientRect();

    // left relative to container, including scroll position
    const left = tabRect.left - containerRect.left + tabsContainer.scrollLeft;
    const width = tabRect.width;

    indicator.style.width = `${width}px`;
    indicator.style.transform = `translateX(${left}px)`;
  }

  // init indicator on first run
  const initialActive = tabsContainer.querySelector('.tab.active') || tabs[0];
  if (initialActive) updateIndicator(initialActive);

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      grids.forEach(grid => {
        grid.style.display = grid.dataset.content === target ? 'grid' : 'none';
        // animate products when tab becomes visible
        if (grid.dataset.content === target && typeof animateProducts === 'function') {
          animateProducts(grid);
        }
      });

      updateIndicator(tab);

      // if the container is scrollable, ensure clicked tab is visible
      const tabOffsetLeft = tab.offsetLeft;
      const tabOffsetRight = tabOffsetLeft + tab.offsetWidth;
      const visibleLeft = tabsContainer.scrollLeft;
      const visibleRight = visibleLeft + tabsContainer.clientWidth;
      if (tabOffsetLeft < visibleLeft) tabsContainer.scrollTo({ left: tabOffsetLeft - 12, behavior: 'smooth' });
      if (tabOffsetRight > visibleRight) tabsContainer.scrollTo({ left: tabOffsetRight - tabsContainer.clientWidth + 12, behavior: 'smooth' });
    });
  });

  // recalc on resize and on scroll
  window.addEventListener('resize', () => {
    const active = tabsContainer.querySelector('.tab.active') || tabs[0];
    if (active) updateIndicator(active);
  });
  tabsContainer.addEventListener('scroll', () => {
    const active = tabsContainer.querySelector('.tab.active') || tabs[0];
    if (active) updateIndicator(active);
  });
}

/* =========================
   SHOP MODAL
========================= */

/* =========================
   MARQUEE
========================= */
function initMarquee() {
  const marquees = document.querySelectorAll('.marquee');
  marquees.forEach(container => {
    const track = container.querySelector('.marquee-track');
    if (!track) return;
    const groups = track.querySelectorAll('.marquee-group');
    if (groups.length === 0) return;

    // ensure there are enough copies so the track's width is at least 2x the container width
    // this makes translateX(-50%) shift by >= container width so there is no blank space
    const firstGroup = groups[0];
    const maxClones = 20;
    let tries = 0;
    while (track.scrollWidth < container.clientWidth * 2 && tries < maxClones) {
      const clone = firstGroup.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
      tries++;
    }

    // force reflow to ensure proper animation calculation
    void track.offsetWidth;
  });
}

function initShopModal() {
  const shopBtn = document.getElementById("shopBtn");
  const shopModal = document.getElementById("shopModal");
  const closeBtn = document.getElementById("closeModal");

  if (!shopBtn || !shopModal) return;

  shopBtn.addEventListener("click", () => {
    shopModal.style.display = "flex";
    lockScroll();
  });

  closeBtn.addEventListener("click", () => {
    shopModal.style.display = "none";
    unlockScroll();
  });

  closeOnBackdrop(shopModal);
}

/* =========================
   PRODUCT MODAL
========================= */
function makeSrcset(basePath, ext) {
  const base = basePath.replace(/\.[^.]+$/, '');
  const sizes = [320, 640, 1024];
  return sizes.map(w => `${base}-${w}.${ext} ${w}w`).join(', ');
}

function initProductModal() {
  // Retry getting modal elements with a small delay to ensure they're loaded
  const getModals = () => {
    const productModal = document.getElementById("productModal");
    const closeBtn = document.getElementById("closeProductModal");
    const modalImage = document.getElementById("modalImage");
    const modalTitle = document.getElementById("modalTitle");
    const modalType = document.getElementById("modalType");
    const modalDescription = document.getElementById("modalDescription");

    return { productModal, closeBtn, modalImage, modalTitle, modalType, modalDescription };
  };

  let retries = 0;
  const maxRetries = 10;

  const tryInit = () => {
    const { productModal, closeBtn, modalImage, modalTitle, modalType, modalDescription } = getModals();

    if (!productModal || !closeBtn || !modalImage || !modalTitle || !modalType || !modalDescription) {
      retries++;
      if (retries < maxRetries) {
        setTimeout(tryInit, 100);
        return;
      } else {
        console.warn('Product modal elements not found after retries');
        return;
      }
    }

    const modalImageWebp = document.getElementById("modalImageWebp");
    const modalExtraImage = document.getElementById("modalExtraImage");
    const modalExtraImageWebp = document.getElementById("modalExtraImageWebp");
    const modalIngredients = document.getElementById("modalIngredients");

    document.addEventListener("click", e => {
      const card = e.target.closest(".product-card");
      if (!card) return;

      try {
        modalTitle.textContent = card.dataset.title;
        modalType.textContent = card.dataset.type;
        modalDescription.textContent = card.dataset.description;

        // Set ingredients
        if (modalIngredients) {
          modalIngredients.textContent = card.dataset.ingredients || 'Ingredients not available';
        }

        // badge for modal (optional) — also add a variant class derived from the badge text
        const modalBadge = document.getElementById('modalBadge');
        if (modalBadge) {
          const badgeText = card.dataset.badge || '';
          if (badgeText) {
            modalBadge.textContent = badgeText;
            modalBadge.style.display = 'inline-block';
            const key = badgeText.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            modalBadge.className = `product-badge product-badge--modal product-badge--${key}`;
          } else {
            modalBadge.style.display = 'none';
            modalBadge.className = 'product-badge product-badge--modal';
          }
        }

        // set responsive srcset and webp source for modal image
        if (modalImageWebp) modalImageWebp.srcset = makeSrcset(card.dataset.image, 'webp');

        if (modalImage) {
          // reset fade state then set src so load event triggers animation
          modalImage.classList.remove('is-loaded');
          // prefer eager loading for modal images so they appear when opened
          modalImage.loading = 'eager';
          modalImage.alt = card.dataset.title || modalImage.alt;
          modalImage.src = card.dataset.image;
          modalImage.srcset = makeSrcset(card.dataset.image, 'jpg');
          const onLoadMain = () => modalImage.classList.add('is-loaded');
          // if image already cached, the load event may not fire — handle that
          if (modalImage.complete && modalImage.naturalWidth > 0) {
            onLoadMain();
          } else {
            modalImage.addEventListener('load', onLoadMain, { once: true });
          }
        }

        if (card.dataset.extraImage) {
          if (modalExtraImageWebp) modalExtraImageWebp.srcset = makeSrcset(card.dataset.extraImage, 'webp');
          modalExtraImage.classList.remove('is-loaded');
          modalExtraImage.loading = 'eager';
          modalExtraImage.alt = `${card.dataset.title} details` || modalExtraImage.alt;
          modalExtraImage.src = card.dataset.extraImage;
          modalExtraImage.srcset = makeSrcset(card.dataset.extraImage, 'jpg');
          const onLoadExtra = () => modalExtraImage.classList.add('is-loaded');
          if (modalExtraImage.complete && modalExtraImage.naturalWidth > 0) {
            onLoadExtra();
          } else {
            modalExtraImage.addEventListener('load', onLoadExtra, { once: true });
          }
          modalExtraImage.parentElement.style.display = "block";
        } else {
          modalExtraImage.parentElement.style.display = "none";
        }

        productModal.style.display = "flex";
        lockScroll();
      } catch (err) {
        console.error('Error opening product modal:', err);
      }
    });

    closeBtn.addEventListener("click", () => {
      productModal.style.display = "none";
      unlockScroll();
    });

    productModal.addEventListener("click", e => {
      if (e.target === productModal) {
        productModal.style.display = "none";
        unlockScroll();
      }
    });

    console.log('Product modal initialized successfully');
  };

  tryInit();
}

/* =========================
   INIT
========================= */
function initImageFade() {
  const imgs = document.querySelectorAll('.product-card img, .hero-image, .product-modal-image, .product-modal-extra img');

  imgs.forEach(img => {
    // If already loaded (cache), mark immediately
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add('is-loaded');
      return;
    }

    // Add load listener to add class when finished loading
    const onLoad = () => {
      img.classList.add('is-loaded');
      img.removeEventListener('load', onLoad);
    };

    img.addEventListener('load', onLoad, { once: true });
  });
}

function runInit() {
  if (window.__siteInitialized) return;
  window.__siteInitialized = true;

  renderProducts();
  initTabs();
  initShopModal();
  initProductModal();

  // ensure marquee content is duplicated enough to create a seamless loop
  initMarquee();
  // re-evaluate on resize (adds clones only if needed)
  window.addEventListener('resize', initMarquee);

  // initialize image fade after products are rendered
  initImageFade();

  // animate products on scroll
  document.querySelectorAll('.product-grid').forEach(grid => {
    if (typeof animateProducts === 'function') animateProducts(grid);
  });
}

/* =========================
   SCROLL ANIMATIONS
========================= */
function animateProducts(grid) {
  if (!grid) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('scroll-animate');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  grid.querySelectorAll('.product-card').forEach(card => {
    observer.observe(card);
  });
}

// If markup is already present (no partials), init on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelector('.product-grid')) runInit();
});

// When includes are loaded, initialize
window.addEventListener('partials:loaded', runInit);