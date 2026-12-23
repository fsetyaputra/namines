class HighlightsModal {
  constructor(modalElement) {
    if (!modalElement) {
      console.error("HighlightsModal: Modal element not found.");
      return;
    }
    this.modal = modalElement;
    this.closeBtn = this.modal.querySelector("#closeHighlightsModal");
    this.gallery = this.modal.querySelector("#highlightsModalGallery");
    this.animationId = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn.addEventListener("click", () => this.close());
    
    this.modal.addEventListener("click", e => {
      if (e.target === this.modal) this._stopAutoScroll();
    });

    if (this.gallery) {
      this.gallery.addEventListener('mouseenter', () => this._stopAutoScroll());
      this.gallery.addEventListener('mouseleave', () => {
        if (this.modal.style.display === 'flex') this._startAutoScroll();
      });
    }

    closeOnBackdrop(this.modal, this.close.bind(this));
  }

  open(data, fallbackImage) {
    let currentImages = [];
    let title = data.title || "Product";

    if (data) {
      currentImages = data.images || (data.image ? [data.image] : []);
    }

    // Fallback to DOM image if no data found
    if (currentImages.length === 0 && fallbackImage) {
      currentImages.push(fallbackImage);
    }

    this._renderGallery(currentImages, title);

    this.modal.style.display = "flex";
    const inner = this.modal.querySelector('.product-modal');
    if (inner) inner.scrollTop = 0;
    const aside = this.modal.querySelector('.product-modal-aside');
    if (aside) aside.scrollTop = 0;
    
    lockScroll();
    this._startAutoScroll();
  }

  close() {
    this._stopAutoScroll();
    this.modal.style.display = "none";
    unlockScroll();
  }

  _renderGallery(images, defaultTitle) {
    if (!this.gallery) return;
    
    this.gallery.innerHTML = images.map(imageData => {
      const src = (typeof imageData === 'object' && imageData.src) ? imageData.src : imageData;
      const title = (typeof imageData === 'object' && imageData.title) ? imageData.title : defaultTitle;
      const subtitle = (typeof imageData === 'object' && imageData.subtitle) ? imageData.subtitle : '';
      
      let srcsetAttr = '';
      if (typeof makeSrcset === 'function') {
        const ext = src.split('.').pop();
        srcsetAttr = `srcset="${makeSrcset(src, ext)}" sizes="(max-width: 900px) 90vw, 600px"`;
      }

      return `
        <figure class="highlights-modal-figure">
          <img src="${src}" alt="${title}" ${srcsetAttr} loading="lazy">
          <figcaption class="highlights-modal-caption">${title}</figcaption>
          ${subtitle ? `<p class="highlights-modal-subtitle">${subtitle}</p>` : ''}
        </figure>
      `;
    }).join('');
  }

  _autoScroll() {
    if (this.modal.style.display === 'none') return;
    
    if (window.innerWidth >= 900 && this.gallery.scrollWidth > this.gallery.clientWidth) {
       this.gallery.scrollLeft += 0.5;
       if (Math.ceil(this.gallery.scrollLeft + this.gallery.clientWidth) >= this.gallery.scrollWidth) {
         this.gallery.scrollLeft = 0;
       }
    }
    this.animationId = requestAnimationFrame(this._autoScroll.bind(this));
  }

  _startAutoScroll() {
    this._stopAutoScroll();
    if (window.innerWidth >= 900) {
      this.animationId = requestAnimationFrame(this._autoScroll.bind(this));
    }
  }

  _stopAutoScroll() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }
}