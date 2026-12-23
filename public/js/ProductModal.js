class ProductModal {
  constructor(modalElement) {
    if (!modalElement) {
      console.error("ProductModal: Modal element not found.");
      return;
    }

    this.modal = modalElement;
    this.overflowDetectTimeout = null;
    this.resetTimeout = null;
    this.autoPlayTimer = null;
    this.isAutoPlayEnabled = true;
    this.currentImageIndex = 0;
    this.currentImages = [];

    // --- DOM Elements ---
    this.closeBtn = this.modal.querySelector("#closeProductModal");
    this.track = this.modal.querySelector("#productModalTrack");
    this.prevBtn = this.modal.querySelector("#productModalPrev");
    this.nextBtn = this.modal.querySelector("#productModalNext");
    this.dotsContainer = this.modal.querySelector("#productModalDots");
    this.titleEl = this.modal.querySelector("#modalTitle");
    this.typeEl = this.modal.querySelector("#modalType");
    this.descriptionEl = this.modal.querySelector("#modalDescription");
    this.ingredientsEl = this.modal.querySelector("#modalIngredients");
    this.priceEl = this.modal.querySelector("#modalPrice");
    this.relatedSection = this.modal.querySelector("#relatedProductsSection");
    this.relatedGrid = this.modal.querySelector("#relatedProductsGrid");
    this.sizeSection = this.modal.querySelector('#sizeSection');
    this.whatsInsideSection = this.modal.querySelector('#whatsInsideSection');
    this.sizeOptionsContainer = this.modal.querySelector('.size-options');
    this.whatsInsideContainer = this.modal.querySelector('.whats-inside-options');
    this.badgeEl = this.modal.querySelector('#modalBadge');
    this.sliderContainer = this.modal.querySelector('.modal-slider-container');

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn.addEventListener("click", () => this.close());
    this.modal.addEventListener("click", e => {
      if (e.target === this.modal) this.close();
    });

    // Slider Events
    if (this.prevBtn) this.prevBtn.addEventListener('click', (e) => { 
      e.stopPropagation(); 
      this._stopAutoPlay();
      this._showPrev(); 
      this._startAutoPlay();
    });
    if (this.nextBtn) this.nextBtn.addEventListener('click', (e) => { 
      e.stopPropagation(); 
      this._stopAutoPlay();
      this._showNext(); 
      this._startAutoPlay();
    });

    // Swipe and Hover Events
    if (this.sliderContainer) {
      this.sliderContainer.addEventListener('touchstart', this._touchStart.bind(this), { passive: true });
      this.sliderContainer.addEventListener('touchmove', this._touchMove.bind(this), { passive: false });
      this.sliderContainer.addEventListener('touchend', this._touchEnd.bind(this));
      this.sliderContainer.addEventListener('touchcancel', this._touchEnd.bind(this));
      this.sliderContainer.addEventListener('mouseenter', () => this._stopAutoPlay());
      this.sliderContainer.addEventListener('mouseleave', () => this._startAutoPlay());
    }

    // Related Products click delegation
    if (this.relatedGrid) {
      this.relatedGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.related-product-card');
        if (card) {
          e.stopPropagation();
          const relatedId = card.dataset.relatedId;
          const relatedProduct = window.PRODUCT_DATA_MAP[relatedId];
          if (relatedProduct) {
            const newDataset = {
              productId: relatedProduct.id,
              title: relatedProduct.title,
              type: relatedProduct.type,
              image: relatedProduct.images && relatedProduct.images.length > 0 ? relatedProduct.images[0] : '',
              description: relatedProduct.description,
              badge: relatedProduct.badge || '',
              ingredients: relatedProduct.ingredients || ''
            };
            this.open(newDataset); // Re-open the modal with new data
          }
        }
      });
    }
  }

  open(dataset) {
    // Clear any pending timeouts from previous openings
    if (this.overflowDetectTimeout) clearTimeout(this.overflowDetectTimeout);
    if (this.resetTimeout) clearTimeout(this.resetTimeout);
    this.overflowDetectTimeout = null;
    this.resetTimeout = null;
    this.isAutoPlayEnabled = true; // Reset on open

    try {
      this.titleEl.textContent = dataset.title;
      this.typeEl.textContent = dataset.type;
      this.descriptionEl.textContent = dataset.description;
      this._handleDescriptionOverflow(dataset.description);

      const productId = dataset.productId;
      const fullProduct = window.PRODUCT_DATA_MAP && window.PRODUCT_DATA_MAP[productId];

      if (this.priceEl && fullProduct && fullProduct.price) {
        this.priceEl.textContent = 'Rp ' + fullProduct.price.toLocaleString('id-ID');
      }

      if (this.ingredientsEl) {
        this.ingredientsEl.textContent = dataset.ingredients || 'Ingredients not available';
      }

      this._renderSizeOrContents(fullProduct);
      this._renderBadge(dataset.badge);
      this._prepareSliderImages(fullProduct, dataset);
      this._renderSlider();
      this._renderRelatedProducts(productId, dataset.type);

    } catch (err) {
      console.error('Error opening product modal:', err);
    } finally {
      this.modal.style.display = "flex";
      this.modal.style.pointerEvents = "auto";
      
      // Scroll content areas to top
      const inner = this.modal.querySelector('.product-modal');
      if (inner) inner.scrollTop = 0;
      const aside = this.modal.querySelector('.product-modal-aside');
      if (aside) aside.scrollTop = 0;

      lockScroll();
    }
  }

  close() {
    if (this.overflowDetectTimeout) clearTimeout(this.overflowDetectTimeout);
    if (this.resetTimeout) clearTimeout(this.resetTimeout);
    this._stopAutoPlay();

    if (this.descriptionEl) {
      this.descriptionEl.style.cssText = '';
      this.descriptionEl.classList.remove('expanded');
      this.descriptionEl.textContent = '';

      // Remove any existing sibling show-more link
      const sibling = this.descriptionEl.nextElementSibling;
      if (sibling && sibling.classList.contains('show-more-link')) {
        sibling.remove();
      }
    }
    
    this.modal.style.display = "none";
    this.modal.style.pointerEvents = "none";
    unlockScroll();
  }

  // --- "Private" Methods ---

  _startAutoPlay() {
    this._stopAutoPlay();
    if (this.isAutoPlayEnabled && this.currentImages.length > 1) {
      this.autoPlayTimer = setInterval(() => {
        this._showNext(true);
      }, 4000);
    }
  }

  _stopAutoPlay() {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
  }

  _updateButtonStates() {
    const hasMultipleImages = this.currentImages.length > 1;
    if (this.prevBtn) {
      this.prevBtn.style.display = hasMultipleImages ? 'flex' : 'none';
      this.prevBtn.disabled = this.currentImageIndex === 0;
    }
    if (this.nextBtn) {
      this.nextBtn.style.display = hasMultipleImages ? 'flex' : 'none';
      this.nextBtn.disabled = this.currentImageIndex === this.currentImages.length - 1;
    }
    if (this.dotsContainer) this.dotsContainer.style.display = hasMultipleImages ? 'flex' : 'none';
  }

  _updateDots() {
    if (!this.dotsContainer) return;
    const dots = this.dotsContainer.querySelectorAll('.modal-dot');
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === this.currentImageIndex);
    });
  }

  _updateSliderPosition() {
    if (this.currentImages.length === 0 || !this.track) return;
    this.track.style.transform = `translateX(-${this.currentImageIndex * 100}%)`;
    this._updateDots();
    this._updateButtonStates();

    const currentImgEl = this.track.querySelectorAll('.modal-slider-image')[this.currentImageIndex];
    if (currentImgEl && this.dotsContainer) {
      this._getDotThemeForImage(currentImgEl, (theme) => {
        this.dotsContainer.classList.remove('light-dots', 'dark-dots');
        this.dotsContainer.classList.add(theme);
      });
    }
  }

  _showNext(isAuto = false) {
    if (this.currentImageIndex < this.currentImages.length - 1) {
      this.currentImageIndex++;
    } else if (isAuto) {
      this.currentImageIndex = 0;
    }
    this._updateSliderPosition();
  }

  _showPrev() {
    if (this.currentImageIndex > 0) {
      this.currentImageIndex--;
      this._updateSliderPosition();
    }
  }

  _touchStart(e) {
    this._stopAutoPlay();
    this.isDragging = true;
    this.dragDirection = null;
    this.startPosX = e.touches[0].clientX;
    this.startPosY = e.touches[0].clientY;
    this.prevTranslate = -this.currentImageIndex * this.sliderContainer.offsetWidth;
    this.track.style.transition = 'none';
  }

  _touchMove(e) {
    if (!this.isDragging) return;
    const diffX = e.touches[0].clientX - this.startPosX;
    const diffY = e.touches[0].clientY - this.startPosY;
    if (this.dragDirection === null && (Math.abs(diffX) > 5 || Math.abs(diffY) > 5)) {
      this.dragDirection = Math.abs(diffX) > Math.abs(diffY) ? 'horizontal' : 'vertical';
    }
    if (this.dragDirection === 'horizontal') {
      e.preventDefault();
      this.currentTranslate = this.prevTranslate + diffX;
      this.track.style.transform = `translateX(${this.currentTranslate}px)`;
    }
  }

  _touchEnd() {
    if (!this.isDragging || this.dragDirection !== 'horizontal') {
      this.isDragging = false;
      this._startAutoPlay();
      return;
    }
    this.isDragging = false;
    const movedBy = this.currentTranslate - this.prevTranslate;
    this.track.style.transition = 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)';
    if (movedBy < -50 && this.currentImageIndex < this.currentImages.length - 1) this._showNext();
    else if (movedBy > 50 && this.currentImageIndex > 0) this._showPrev();
    else this._updateSliderPosition();
    this._startAutoPlay();
  }

  _handleDescriptionOverflow(descriptionText) {
    const el = this.descriptionEl;
    el.classList.remove('expanded');
    el.style.cssText = '';
    el.innerHTML = descriptionText;

    // Remove any existing sibling show-more link
    const sibling = el.nextElementSibling;
    if (sibling && sibling.classList.contains('show-more-link')) {
      sibling.remove();
    }

    this.overflowDetectTimeout = setTimeout(() => {
      if (el.scrollHeight > el.clientHeight + 5) {
        const fullText = descriptionText;
        const maxHeight = el.clientHeight;
        let truncatedText = fullText;
        
        // Create a temporary link to measure
        const link = document.createElement('a');
        link.href = '#';
        link.className = 'show-more-link';
        link.textContent = 'Show more';
        link.style.marginLeft = '4px';
        link.style.cursor = 'pointer';

        // Truncate loop
        let i = 0;
        while (el.scrollHeight > maxHeight && i < 200) {
          const lastSpace = truncatedText.lastIndexOf(' ');
          if (lastSpace === -1) break;
          truncatedText = truncatedText.substring(0, lastSpace);
          
          el.innerHTML = truncatedText + '... ';
          el.appendChild(link);
          i++;
        }

        const createLink = (text, handler) => {
          const a = document.createElement('a');
          a.href = '#';
          a.className = 'show-more-link';
          a.textContent = text;
          a.style.marginLeft = '4px';
          a.style.cursor = 'pointer';
          a.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            handler();
          });
          return a;
        };

        const expand = () => {
          el.classList.add('expanded');
          el.innerHTML = fullText + ' ';
          el.appendChild(createLink('Show less', collapse));
        };

        const collapse = () => {
          el.classList.remove('expanded');
          el.innerHTML = truncatedText + '... ';
          el.appendChild(createLink('Show more', expand));
        };

        // Initial state
        collapse();
      }
    }, 100);
  }

  _renderSizeOrContents(fullProduct) {
    if (!fullProduct) return;

    if ((fullProduct.type === 'Bundling' || fullProduct.type === 'Gift') && fullProduct.contents) {
      this.sizeSection.style.display = 'none';
      this.whatsInsideSection.style.display = 'block';
      this.whatsInsideContainer.innerHTML = fullProduct.contents.map(item => `
        <div style="display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px;">
          <span>${item.name}</span>
          <span style="color: #999;">${item.qty}</span>
        </div>
      `).join('');
    } else {
      this.sizeSection.style.display = 'block';
      this.whatsInsideSection.style.display = 'none';
      if (this.sizeOptionsContainer && (fullProduct.sizeOptions || fullProduct.sizes)) {
        const sizeOptions = fullProduct.sizeOptions || [];
        this.sizeOptionsContainer.innerHTML = sizeOptions.map(({ size }) => {
          const boldSize = size.replace(/^(\w+)\s/, '<strong>$1</strong> ');
          return `<span class="size-option" data-size="${size}">${boldSize}</span>`;
        }).join('');

        this.sizeOptionsContainer.querySelectorAll('.size-option').forEach(sizeBtn => {
          sizeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.sizeOptionsContainer.querySelectorAll('.size-option').forEach(btn => btn.classList.remove('active'));
            sizeBtn.classList.add('active');
            
            const selectedSize = sizeBtn.dataset.size;
            if (fullProduct.sizeOptions) {
              const selectedOption = fullProduct.sizeOptions.find(opt => opt.size === selectedSize);
              if (selectedOption && this.priceEl) {
                this.priceEl.textContent = 'Rp ' + selectedOption.price.toLocaleString('id-ID');
              }
            }
          });
        });

        const firstSizeBtn = this.sizeOptionsContainer.querySelector('.size-option');
        if (firstSizeBtn) firstSizeBtn.click();
      }
    }
  }

  _renderBadge(badgeText) {
    if (this.badgeEl) {
      if (badgeText) {
        this.badgeEl.textContent = badgeText;
        this.badgeEl.style.display = 'inline-block';
        const key = badgeText.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        this.badgeEl.className = `product-badge product-badge--modal product-badge--${key}`;
      } else {
        this.badgeEl.style.display = 'none';
        this.badgeEl.className = 'product-badge product-badge--modal';
      }
    }
  }

  _prepareSliderImages(fullProduct, dataset) {
    this.currentImages = [];
    if (fullProduct && fullProduct.images && fullProduct.images.length > 0) {
      this.currentImages = fullProduct.images;
    } else if (dataset.image) {
      this.currentImages.push(dataset.image);
    }
    this.currentImageIndex = 0;
  }

  _renderSlider() {
    if (this.dotsContainer) {
      this.dotsContainer.innerHTML = '';
      this.currentImages.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.className = 'modal-dot';
        dot.ariaLabel = `Go to image ${idx + 1}`;
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          this._stopAutoPlay();
          this.currentImageIndex = idx;
          this._updateSliderPosition();
          this._startAutoPlay();
        });
        this.dotsContainer.appendChild(dot);
      });
    }

    if (this.track) {
      this.track.innerHTML = '';
      this.currentImages.forEach((src, idx) => {
        const img = document.createElement('img');
        img.src = src;
        img.className = 'modal-slider-image product-modal-image';
        img.alt = this.titleEl.textContent || 'Product Image';
        if (typeof makeSrcset === 'function') {
          img.srcset = makeSrcset(src, 'jpg');
        }
        img.loading = idx === 0 ? "eager" : "lazy";

        if (idx === 0) {
          img.classList.remove('is-loaded');
          const onLoadMain = () => img.classList.add('is-loaded');
          if (img.complete && img.naturalWidth > 0) onLoadMain();
          else img.addEventListener('load', onLoadMain, { once: true });
        } else {
          img.classList.add('is-loaded');
        }
        this.track.appendChild(img);
      });
    }

    this._updateSliderPosition();
    this._startAutoPlay();
  }

  _renderRelatedProducts(currentProductId, currentProductType) {
    if (!this.relatedSection || !this.relatedGrid || !window.PRODUCT_DATA_MAP) return;

    const allProducts = Object.values(window.PRODUCT_DATA_MAP);
    let related = allProducts.filter(p => p.id !== currentProductId && p.type === currentProductType);

    for (let i = related.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [related[i], related[j]] = [related[j], related[i]];
    }

    if (related.length < 3) {
      let fallback = [];
      if (currentProductType && currentProductType.includes('Cookie')) {
        fallback = allProducts.filter(p => p.id !== currentProductId && p.type !== currentProductType && p.type.includes('Cookie'));
      } else {
        fallback = allProducts.filter(p => p.id !== currentProductId && p.type !== currentProductType);
      }
      for (let i = fallback.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [fallback[i], fallback[j]] = [fallback[j], fallback[i]];
      }
      related = related.concat(fallback);
    }

    related = related.slice(0, 3);

    if (related.length > 0) {
      this.relatedSection.style.display = 'block';
      this.relatedGrid.innerHTML = related.map(p => {
        const image = p.images && p.images.length > 0 ? p.images[0] : '';
        let srcset = '', webpSrcset = '';
        if (typeof makeSrcset === 'function') {
          srcset = `srcset="${makeSrcset(image, 'jpg')}" sizes="(max-width: 768px) 33vw, 200px"`;
          webpSrcset = `<source type="image/webp" srcset="${makeSrcset(image, 'webp')}" sizes="(max-width: 768px) 33vw, 150px">`;
        }
        return `
        <div class="product-card related-product-card" data-related-id="${p.id}">
          <picture>
            ${webpSrcset}
            <img src="${image}" ${srcset} alt="${p.title}" loading="lazy">
          </picture>
          <h4>${p.title}</h4>
          <p>${p.type}</p>
        </div>
      `}).join('');

      this.relatedGrid.querySelectorAll('img').forEach(img => {
        if (img.complete && img.naturalWidth > 0) img.classList.add('is-loaded');
        else img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      });
    } else {
      this.relatedSection.style.display = 'none';
    }
  }

  _getDotThemeForImage(img, callback) {
    if (!img || !img.src) {
      if (callback) callback('light-dots');
      return;
    }

    const processImage = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const sampleWidth = Math.min(100, img.naturalWidth);
      const sampleHeight = Math.min(30, img.naturalHeight);
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      try {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const startX = (canvas.width / 2) - (sampleWidth / 2);
        const startY = canvas.height - sampleHeight - 16;
        const imageData = ctx.getImageData(startX, startY, sampleWidth, sampleHeight).data;
        let r = 0, g = 0, b = 0;

        for (let i = 0; i < imageData.length; i += 4) {
          r += imageData[i];
          g += imageData[i + 1];
          b += imageData[i + 2];
        }

        const pixelCount = imageData.length / 4;
        const luminance = (0.299 * (r/pixelCount) + 0.587 * (g/pixelCount) + 0.114 * (b/pixelCount));
        const theme = luminance > 140 ? 'dark-dots' : 'light-dots';
        if (callback) callback(theme);

      } catch (e) {
        console.error("Could not get image data for theme detection:", e);
        if (callback) callback('light-dots');
      }
    };

    if (img.complete && img.naturalWidth > 0) processImage();
    else img.addEventListener('load', processImage, { once: true });
  }
}