document.addEventListener("DOMContentLoaded", () => {
  // --- Registro privado de eventos (Google Analytics 4 cuando esté activo) ---
  function trackEvent(eventName, extra = {}) {
    if (!eventName) return;
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, extra);
    }
  }

  // --- Filtros por categoría ---
  const filterButtons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".card");
  const sections = document.querySelectorAll(".catalog-section");
  const filterCount = document.getElementById("filterCount");

  function syncActiveFilterButton(category) {
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === category);
    });
  }

  function applyFilter(category) {
    const targetCategory = category || "all";
    let visibleCards = 0;

    cards.forEach((card) => {
      const cardCategory = card.dataset.category;
      const matches = targetCategory === "all" || cardCategory === targetCategory;
      card.classList.toggle("is-hidden", !matches);
      if (matches) visibleCards++;
    });

    sections.forEach((section) => {
      const hasVisible = section.querySelectorAll(".card:not(.is-hidden)").length > 0;
      section.classList.toggle("is-hidden", !hasVisible);
    });

    syncActiveFilterButton(targetCategory);

    if (filterCount) {
      filterCount.textContent =
        targetCategory === "all"
          ? `Mostrando todos (${visibleCards})`
          : `Mostrando ${visibleCards} ${visibleCards === 1 ? "resultado" : "resultados"}`;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.filter || "all";
      applyFilter(category);
      trackEvent("filtrar_proyectos", { categoria: category });
    });
  });

  document.querySelectorAll("a[data-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      const category = link.dataset.filter || "all";
      applyFilter(category);
      trackEvent("filtrar_proyectos", { categoria: category });
    });
  });

  applyFilter("all");

  // --- Galería / Carrusel de CHARVIS 1.0 ---
  const carousel = document.querySelector("[data-carousel]");
  const charvisDots = carousel ? Array.from(carousel.querySelectorAll(".carousel-dot")) : [];
  const charvisSlides = charvisDots.map((dot, idx) => ({
    index: idx,
    src: dot.dataset.src || "",
    title: dot.dataset.title || `CHARVIS 1.0 (${idx + 1}/${charvisDots.length})`,
    caption: dot.dataset.caption || `${idx + 1} / ${charvisDots.length}`,
  }));

  let currentIndex = 0;
  let modalGalleryList = null;
  let modalGalleryIndex = 0;

  function renderSlide(index, shouldTrack = false) {
    if (!carousel || !charvisSlides.length) return;

    const imgEl = carousel.querySelector(".carousel-img");
    const captionEl = carousel.querySelector("[data-carousel-caption]");
    const counterEl = carousel.querySelector("[data-carousel-counter]");
    const expandBtn = document.querySelector("[data-charvis-open-current]");

    const total = charvisSlides.length;
    currentIndex = ((index % total) + total) % total;
    const activeSlide = charvisSlides[currentIndex];

    if (imgEl) {
      imgEl.src = activeSlide.src;
      imgEl.alt = activeSlide.title;
    }
    if (captionEl) captionEl.textContent = activeSlide.caption;
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${total}`;

    charvisDots.forEach((dot, idx) => {
      const isSelected = idx === currentIndex;
      dot.classList.toggle("active", isSelected);
      dot.setAttribute("aria-selected", String(isSelected));
    });

    if (expandBtn) {
      expandBtn.dataset.mediaSrc = activeSlide.src;
      expandBtn.dataset.mediaTitle = activeSlide.title;
    }

    if (shouldTrack) {
      trackEvent("cambiar_captura_charvis", {
        captura_numero: currentIndex + 1,
        captura_src: activeSlide.src,
      });
    }
  }

  if (carousel && charvisSlides.length) {
    renderSlide(0, false);
  }

  // --- Visor Modal de Imágenes, Videos y Detalles ---
  const modal = document.getElementById("mediaModal");
  const modalTitle = document.getElementById("mediaModalTitle");
  const modalBody = document.getElementById("mediaModalBody");
  const modalClose = document.getElementById("mediaModalClose");

  function renderModalImageWithGallery(galleryList, idx) {
    if (!modal || !modalBody || !galleryList || !galleryList.length) return;

    const total = galleryList.length;
    modalGalleryIndex = ((idx % total) + total) % total;
    const item = galleryList[modalGalleryIndex];

    modalTitle.textContent = item.title || `Vista previa (${modalGalleryIndex + 1}/${total})`;
    modalBody.innerHTML = "";
    modalBody.classList.remove("is-details-view");

    const stage = document.createElement("div");
    stage.className = "modal-img-stage";

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.title || "Captura de proyecto";

    const prevModalBtn = document.createElement("button");
    prevModalBtn.type = "button";
    prevModalBtn.className = "modal-arrow prev";
    prevModalBtn.setAttribute("aria-label", "Captura anterior");
    prevModalBtn.innerHTML = "&lsaquo;";
    prevModalBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      renderModalImageWithGallery(galleryList, modalGalleryIndex - 1);
    });

    const nextModalBtn = document.createElement("button");
    nextModalBtn.type = "button";
    nextModalBtn.className = "modal-arrow next";
    nextModalBtn.setAttribute("aria-label", "Siguiente captura");
    nextModalBtn.innerHTML = "&rsaquo;";
    nextModalBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      renderModalImageWithGallery(galleryList, modalGalleryIndex + 1);
    });

    stage.appendChild(img);
    stage.appendChild(prevModalBtn);
    stage.appendChild(nextModalBtn);
    modalBody.appendChild(stage);

    if (galleryList === charvisSlides) {
      renderSlide(modalGalleryIndex, false);
    }
  }

  function openMediaModal({ type, src, templateId, title, isCharvisImage = false }) {
    if (!modal || !modalBody) return;

    modalGalleryList = null;
    modalTitle.textContent = title || "Vista previa";
    modalBody.innerHTML = "";
    modalBody.classList.remove("is-details-view");

    if (type === "details" && templateId) {
      const tpl = document.getElementById(templateId);
      if (!tpl) return;
      modalBody.classList.add("is-details-view");
      modalBody.appendChild(tpl.content.cloneNode(true));
      modalBody.scrollTop = 0;
    } else if (type === "video" && src) {
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      modalBody.appendChild(video);
    } else if (src) {
      if (isCharvisImage && charvisSlides.length > 0) {
        const foundIdx = charvisSlides.findIndex((s) => s.src === src);
        const startIdx = foundIdx >= 0 ? foundIdx : currentIndex;
        modalGalleryList = charvisSlides;
        renderModalImageWithGallery(charvisSlides, startIdx);
      } else {
        const img = document.createElement("img");
        img.src = src;
        img.alt = title || "Captura de proyecto";
        modalBody.appendChild(img);
      }
    } else {
      return;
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

    modalGalleryList = null;
    modalBody.innerHTML = "";
    modalBody.classList.remove("is-details-view");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (event) => {
    const prevTrigger = event.target.closest("[data-carousel-prev]");
    if (prevTrigger) {
      event.preventDefault();
      renderSlide(currentIndex - 1, true);
      return;
    }

    const nextTrigger = event.target.closest("[data-carousel-next]");
    if (nextTrigger) {
      event.preventDefault();
      renderSlide(currentIndex + 1, true);
      return;
    }

    const dotTrigger = event.target.closest(".carousel-dot");
    if (dotTrigger && carousel) {
      event.preventDefault();
      const idx = charvisDots.indexOf(dotTrigger);
      if (idx !== -1) {
        renderSlide(idx, true);
      }
      return;
    }

    const trigger = event.target.closest(
      ".btn-media[data-media-src], .btn-media[data-template-id]"
    );
    if (trigger) {
      event.preventDefault();
      if (trigger.dataset.trackEvent) {
        trackEvent(trigger.dataset.trackEvent);
      }
      const isCharvisImage =
        trigger.hasAttribute("data-charvis-open-current") ||
        (trigger.dataset.mediaSrc || "").includes("charvis-");

      openMediaModal({
        type: trigger.dataset.mediaType,
        src: trigger.dataset.mediaSrc,
        templateId: trigger.dataset.templateId,
        title: trigger.dataset.mediaTitle,
        isCharvisImage,
      });
      return;
    }

    if (event.target.closest("[data-close-modal]")) {
      closeMediaModal();
      return;
    }

    const tracked = event.target.closest("[data-track-event]");
    if (
      tracked &&
      !tracked.classList.contains("filter-btn") &&
      !tracked.matches("a[data-filter]")
    ) {
      trackEvent(tracked.dataset.trackEvent);
    }
  });

  if (modalClose) {
    modalClose.addEventListener("click", closeMediaModal);
  }

  document.addEventListener("keydown", (event) => {
    if (!modal || !modal.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      closeMediaModal();
    } else if (modalGalleryList && modalGalleryList.length > 1) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderModalImageWithGallery(modalGalleryList, modalGalleryIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderModalImageWithGallery(modalGalleryList, modalGalleryIndex + 1);
      }
    }
  });
});