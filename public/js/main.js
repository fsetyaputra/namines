/* =========================
   UTILS
========================= */
function lockScroll() {
  document.body.classList.add("modal-open");
}

function unlockScroll() {
  document.body.classList.remove("modal-open");
}

/* =========================
   SLIDER
========================= */
class Slider {
  constructor(container) {
    this.container = container;
    this.isWholesale = container.classList.contains('wholesale-container');

    const wrapperSelector = this.isWholesale ? '.wholesale-wrapper' : '.highlights-wrapper';
    const itemSelector = this.isWholesale ? '.wholesale-item' : '.highlights-item';
    const prevSelector = this.isWholesale ? '.wholesale-prev' : '.highlights-prev';
    const nextSelector = this.isWholesale ? '.wholesale-next' : '.highlights-next';

    this.wrapper = container.querySelector(wrapperSelector);
    this.items = this.wrapper.querySelectorAll(itemSelector);
    this.prevBtn = container.querySelector(prevSelector);
    this.nextBtn = container.querySelector(nextSelector);

    if (!this.prevBtn || !this.nextBtn || this.items.length === 0) return;

    this.itemCount = this.items.length;
    this.currentIndex = 0;

    this.init();
  }

  init() {
    this.updateButtonStates();
    
    // Delay binding to ensure layout is settled
    setTimeout(() => {
      this.bindEvents();
    }, 100);
  }

  bindEvents() {
    this.prevBtn.addEventListener('click', () => {
      if (this.currentIndex > 0) this.scrollToItem(this.currentIndex - 1);
      this.prevBtn.blur();
    });

    this.nextBtn.addEventListener('click', () => {
      if (this.currentIndex < this.itemCount - 1) this.scrollToItem(this.currentIndex + 1);
      this.nextBtn.blur();
    });

    let scrollTimeout;
    this.wrapper.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.updateCurrentItemFromScroll();
      }, 50);
    });
  }

  updateButtonStates() {
    this.prevBtn.disabled = this.currentIndex === 0;
    this.nextBtn.disabled = this.currentIndex === this.itemCount - 1;
  }

  scrollToItem(index) {
    this.currentIndex = Math.max(0, Math.min(index, this.itemCount - 1));
    const item = this.items[this.currentIndex];

    // Check if we should align to start (desktop/wide) or center (mobile)
    const isWide = this.wrapper.clientWidth > item.offsetWidth * 1.5;

    if (isWide) {
      // Align to start, subtracting the first item's offset to preserve initial padding/margin
      this.wrapper.scrollLeft = item.offsetLeft - this.items[0].offsetLeft;
    } else {
      const itemCenter = item.offsetLeft + item.offsetWidth / 2;
      const visibleCenter = this.wrapper.clientWidth / 2;
      this.wrapper.scrollLeft = itemCenter - visibleCenter;
    }

    this.updateButtonStates();
  }

  updateCurrentItemFromScroll() {
    // If scrolled to start, force index 0.
    if (this.wrapper.scrollLeft <= 5) {
      this.currentIndex = 0;
      this.updateButtonStates();
      return;
    }

    const firstItem = this.items[0];
    const isWide = this.wrapper.clientWidth > (firstItem ? firstItem.offsetWidth * 1.5 : 500);
    const wrapperRect = this.wrapper.getBoundingClientRect();
    
    const targetPoint = isWide 
      ? wrapperRect.left + (firstItem ? firstItem.offsetLeft : 0)
      : wrapperRect.left + wrapperRect.width / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    this.items.forEach((item, index) => {
      const itemRect = item.getBoundingClientRect();
      const pointToCompare = isWide ? itemRect.left : (itemRect.left + itemRect.width / 2);
      const distance = Math.abs(pointToCompare - targetPoint);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    this.currentIndex = closestIndex;
    this.updateButtonStates();

    const isAtEnd = this.wrapper.scrollLeft + this.wrapper.clientWidth >= this.wrapper.scrollWidth - 5;
    if (isAtEnd) this.nextBtn.disabled = true;
  }
}

function initSlider() {
  const containers = document.querySelectorAll('.highlights-container, .wholesale-container');
  containers.forEach(container => new Slider(container));
}

function closeOnBackdrop(modal, closeCallback) {
  modal.addEventListener("click", e => {
    if (e.target === modal) {
      if (closeCallback) {
        closeCallback();
      } else {
        modal.style.display = "none";
        unlockScroll();
      }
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
      // Center the active tab
      const tabCenter = tab.offsetLeft + (tab.offsetWidth / 2);
      const containerCenter = tabsContainer.clientWidth / 2;
      
      tabsContainer.scrollTo({ 
        left: tabCenter - containerCenter, 
        behavior: 'smooth' 
      });
    });
  });

  // recalc indicator on resize and scroll
  const updateActiveIndicator = () => {
    const active = tabsContainer.querySelector('.tab.active') || tabs[0];
    if (active) updateIndicator(active);
  };
  
  window.addEventListener('resize', updateActiveIndicator);
  tabsContainer.addEventListener('scroll', updateActiveIndicator);

  // Remove tabs navigation buttons if they exist
  const tabsWrapper = document.querySelector('.tabs-wrapper');
  if (tabsWrapper) {
    const prevBtn = tabsWrapper.querySelector('.tabs-prev');
    const nextBtn = tabsWrapper.querySelector('.tabs-next');
    if (prevBtn) prevBtn.remove();
    if (nextBtn) nextBtn.remove();
  }

  // Defer the initial indicator positioning until after the first layout and paint.
  // This prevents misalignment when elements like navigation buttons are hidden,
  // causing the tab container to shift.
  setTimeout(() => {
    updateActiveIndicator();
    // A second update after a delay accounts for late-settling layout shifts, like from web fonts.
    setTimeout(() => {
      updateActiveIndicator();
    }, 150);
  }, 0);
}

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

  if (!shopBtn || !shopModal) {
    console.warn('Shop modal elements not found. Retrying in 100ms...');
    setTimeout(initShopModal, 100);
    return;
  }
  
  const closeModal = () => {
    shopModal.style.display = "none";
    unlockScroll();
  };

  shopBtn.addEventListener("click", () => {
    shopModal.style.display = "flex";
    const inner = shopModal.querySelector('.modal');
    if (inner) inner.scrollTop = 0;
    lockScroll();
  });

  closeBtn.addEventListener("click", closeModal);

  closeOnBackdrop(shopModal, closeModal);
}

/* =========================
   SHOW MORE
========================= */
function initShowMore() {
  const grids = document.querySelectorAll('.product-grid');
  
  grids.forEach(grid => {
    // Prevent duplicate initialization
    if (grid.querySelector('.show-more-container')) return;

    const items = Array.from(grid.querySelectorAll('.product-card'));
    if (items.length === 0) return;

    // Create button container
    const btnContainer = document.createElement('div');
    btnContainer.className = 'show-more-container';
    btnContainer.style.gridColumn = '1 / -1';
    btnContainer.style.textAlign = 'center';
    btnContainer.style.marginTop = '30px';
    btnContainer.style.display = 'none';

    const btn = document.createElement('button');
    btn.textContent = 'Show more';
    btn.className = 'primary-btn';
    btn.style.padding = '12px 48px';
    btn.style.minWidth = 'auto';
    
    btnContainer.appendChild(btn);
    grid.appendChild(btnContainer);

    let isExpanded = false;

    const updateVisibility = () => {
      if (isExpanded) {
        items.forEach(item => item.style.display = '');
        btnContainer.style.display = 'none';
        return;
      }

      const isMobile = window.innerWidth < 768;
      const limit = isMobile ? 6 : 8;

      if (items.length <= limit) {
        items.forEach(item => item.style.display = '');
        btnContainer.style.display = 'none';
      } else {
        items.forEach((item, index) => {
          item.style.display = index < limit ? '' : 'none';
        });
        btnContainer.style.display = 'block';
      }
    };

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      isExpanded = true;

      const isMobile = window.innerWidth < 768;
      const limit = isMobile ? 6 : 8;

      items.forEach((item, index) => {
        if (index >= limit) {
          item.style.animationDelay = `${(index - limit) * 0.2}s`;
        }
      });

      updateVisibility();
    });

    // Attach update function to grid for resize handler
    grid._updateShowMore = updateVisibility;
    
    // Initial run
    updateVisibility();
  });

  // Global resize handler
  if (!window._showMoreResizeHandler) {
    window._showMoreResizeHandler = () => {
      document.querySelectorAll('.product-grid').forEach(grid => {
        if (grid._updateShowMore) grid._updateShowMore();
      });
    };
    window.addEventListener('resize', window._showMoreResizeHandler);
  }
}

/* =========================
   INIT
========================= */
function initImageFade() {
  const imgs = document.querySelectorAll('.product-card img, .hero-image, .product-modal-image');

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

  // Render products first, before initializing modal
  if (typeof renderProducts === 'function') {
    renderProducts();
  }

  if (typeof renderSliders === 'function') {
    renderSliders();
  }
  
  initTabs();
  
  // Only initialize modals if their elements exist on the page
  if (document.getElementById("shopBtn")) initShopModal();
  
  if (document.getElementById("productModal") && typeof ProductModal === 'function') {
    const productModalInstance = new ProductModal(document.getElementById("productModal"));
    document.addEventListener("click", (e) => {
      const card = e.target.closest(".product-card:not(.related-product-card)");
      if (card) {
        e.preventDefault();
        productModalInstance.open(card.dataset);
      }
    });
  }

  if (document.getElementById("highlightsModal") && typeof HighlightsModal === 'function') {
    const highlightsModalInstance = new HighlightsModal(document.getElementById("highlightsModal"));
    document.addEventListener("click", (e) => {
      const sliderItem = e.target.closest("[data-highlights-item]");
      if (!sliderItem) return;

      const wrapper = sliderItem.closest('.highlights-wrapper');
      let index = 0;
      if (wrapper) {
        const items = Array.from(wrapper.querySelectorAll('[data-highlights-item]'));
        index = items.indexOf(sliderItem);
      }

      const data = (typeof HIGHLIGHTS_ITEMS !== 'undefined') ? HIGHLIGHTS_ITEMS[index] : {};
      const fallbackImg = sliderItem.querySelector('img')?.src;
      highlightsModalInstance.open(data, fallbackImg);
    });
  }

  if (document.getElementById("wholesaleModal") && typeof WholesaleModal === 'function') {
    const wholesaleModalInstance = new WholesaleModal(document.getElementById("wholesaleModal"));
    document.addEventListener("click", (e) => {
      const sliderItem = e.target.closest(".wholesale-section [data-wholesale-item]");
      if (!sliderItem) return;

      const wrapper = sliderItem.closest('.wholesale-wrapper');
      let index = 0;
      if (wrapper) {
        const items = Array.from(wrapper.querySelectorAll('[data-wholesale-item]'));
        index = items.indexOf(sliderItem);
      }

      const data = (typeof WHOLESALE_ITEMS !== 'undefined') ? WHOLESALE_ITEMS[index] : {};
      const fallbackTitle = sliderItem.querySelector("h3")?.textContent || "Wholesale Product";
      const fallbackImg = sliderItem.querySelector('img')?.src;
      wholesaleModalInstance.open(data, fallbackTitle, fallbackImg);
    });
  }
  
  initSlider();
  initShowMore();

  // ensure marquee content is duplicated enough to create a seamless loop
  initMarquee();
  // re-evaluate on resize (adds clones only if needed)
  window.addEventListener('resize', initMarquee);

  // initialize image fade after products are rendered
  initImageFade();

  initParallax();

  // animate products on scroll
  document.querySelectorAll('.product-grid').forEach(grid => {
    if (typeof animateProducts === 'function') animateProducts(grid);
  });

  initSectionAnimations();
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

function initSectionAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;

        // If target is a wrapper, animate its children
        if (target.classList.contains('highlights-wrapper') || target.classList.contains('wholesale-wrapper')) {
          Array.from(target.children).forEach(child => {
            child.classList.add('scroll-animate');
            child.addEventListener('animationend', () => {
              child.classList.remove('scroll-animate');
            }, { once: true });
          });
        } else {
          target.classList.add('scroll-animate');
          
          // Remove class after animation to prevent conflict with hover effects
          target.addEventListener('animationend', () => {
            target.classList.remove('scroll-animate');
          }, { once: true });
        }

        observer.unobserve(target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  const hero = document.querySelector('.hero');
  if (hero) {
    Array.from(hero.children).forEach(child => observer.observe(child));
  }

  const story = document.querySelector('.story');
  if (story) {
    Array.from(story.children).forEach(child => observer.observe(child));
  }

  // Highlights and Wholesale wrappers
  document.querySelectorAll('.highlights-wrapper, .wholesale-wrapper').forEach(wrapper => {
    observer.observe(wrapper);
  });
}

/* =========================
   PARALLAX
========================= */
function initParallax() {
  const heroImage = document.querySelector('.hero-image');
  if (!heroImage) return;

  window.addEventListener('scroll', () => {
    if (window.innerWidth >= 768) {
      const scrolled = window.scrollY;
      // Move image down at 20% of scroll speed
      if (scrolled < 1200) {
        heroImage.style.transform = `translateY(${scrolled * 0.2}px)`;
      }
    } else {
      heroImage.style.transform = 'none';
    }
  });
}

// If markup is already present (no partials), init on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  // Always try to render products if data is available
  if (typeof PRODUCTS !== 'undefined' && window.renderProducts) {
    renderProducts();
  }
});

// When includes are loaded, initialize
window.addEventListener('partials:loaded', runInit);