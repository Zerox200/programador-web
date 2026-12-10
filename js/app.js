document.addEventListener("DOMContentLoaded", () => {
  // --- Filtros por categoría ---
  const filterButtons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".card");
  const sections = document.querySelectorAll(".catalog-section");
  const filterCount = document.getElementById("filterCount");

  function applyFilter(category) {
    let visibleCards = 0;

    cards.forEach((card) => {
      const cardCategory = card.dataset.category;
      const matches = category === "all" || cardCategory === category;
      card.classList.toggle("is-hidden", !matches);
      if (matches) visibleCards++;
    });

    sections.forEach((section) => {
      const hasVisible = section.querySelectorAll(".card:not(.is-hidden)").length > 0;
      section.classList.toggle("is-hidden", !hasVisible);
    });

    if (filterCount) {
      filterCount.textContent =
        category === "all"
          ? `Mostrando todos (${visibleCards})`
          : `Mostrando ${visibleCards} ${visibleCards === 1 ? "resultado" : "resultados"}`;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilter(btn.dataset.filter);
    });
  });

  applyFilter("all");

  // --- Visor Modal de Imágenes y Videos ---
  const modal = document.getElementById("mediaModal");
  const modalTitle = document.getElementById("mediaModalTitle");
  const modalBody = document.getElementById("mediaModalBody");
  const modalClose = document.getElementById("mediaModalClose");

  function openMediaModal(type, src, title) {
    if (!modal || !modalBody || !src) return;

    modalTitle.textContent = title || "Vista previa";
    modalBody.innerHTML = "";

    if (type === "video") {
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      modalBody.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = src;
      img.alt = title || "Captura de proyecto";
      modalBody.appendChild(img);
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeMediaModal() {
    if (!modal || !modalBody) return;

    const activeVideo = modalBody.querySelector("video");
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.removeAttribute("src");
    }

    modalBody.innerHTML = "";
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".btn-media[data-media-src]");
    if (trigger) {
      event.preventDefault();
      openMediaModal(
        trigger.dataset.mediaType,
        trigger.dataset.mediaSrc,
        trigger.dataset.mediaTitle
      );
      return;
    }

    if (event.target.closest("[data-close-modal]")) {
      closeMediaModal();
    }
  });

  if (modalClose) {
    modalClose.addEventListener("click", closeMediaModal);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && modal.classList.contains("is-open")) {
      closeMediaModal();
    }
  });
});