class WholesaleModal {
  constructor(modalElement) {
    if (!modalElement) {
      console.error("WholesaleModal: Modal element not found.");
      return;
    }
    this.modal = modalElement;
    this.closeBtn = this.modal.querySelector("#closeWholesaleModal");
    this.titleEl = this.modal.querySelector("#wholesaleModalTitle");
    this.subtitleEl = this.modal.querySelector("#wholesaleModalSubtitle");
    this.descEl = this.modal.querySelector("#wholesaleModalDescription");
    this.imageEl = this.modal.querySelector("#wholesaleModalImage");

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn.addEventListener("click", () => this.close());
    closeOnBackdrop(this.modal, this.close.bind(this));

    // FAQ Accordion
    const faqQuestions = this.modal.querySelectorAll('.faq-question');
    faqQuestions.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = btn.parentElement;
        const isActive = item.classList.contains('active');
        
        // Close others
        this.modal.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
        
        if (!isActive) {
          item.classList.add('active');
        }
      });
    });
  }

  open(data, fallbackTitle, fallbackImage) {
    const title = data.title || fallbackTitle;
    let imageSrc = data.image || fallbackImage || "";
    let description = "";
    let subtitle = "";

    if (data.description) subtitle = data.description;

    if (data.modalDescription) {
      description = data.modalDescription;
    } else if (data.description) {
      description = data.description;
      subtitle = ""; // Avoid duplication
    }

    if (this.titleEl) this.titleEl.textContent = title;
    if (this.subtitleEl) {
      this.subtitleEl.textContent = subtitle;
      this.subtitleEl.style.display = subtitle ? 'block' : 'none';
    }
    if (this.descEl) this.descEl.textContent = description;
    if (this.imageEl) {
      this.imageEl.src = imageSrc;
      this.imageEl.alt = title;
    }

    this.modal.style.display = "flex";
    const inner = this.modal.querySelector('.product-modal');
    if (inner) inner.scrollTop = 0;
    const aside = this.modal.querySelector('.product-modal-aside');
    if (aside) aside.scrollTop = 0;
    lockScroll();
  }

  close() {
    this.modal.style.display = "none";
    unlockScroll();
  }
}