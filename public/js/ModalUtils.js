/* =========================
   UTILS
========================= */
function lockScroll() {
  document.body.classList.add("modal-open");
}

function unlockScroll() {
  document.body.classList.remove("modal-open");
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