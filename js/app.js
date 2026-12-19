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

  // Enlaces con data-filter (si se usan en navegación)
  document.querySelectorAll("a[data-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      const category = link.dataset.filter || "all";
      applyFilter(category);
      trackEvent("filtrar_proyectos", { categoria: category });
    });
  });

  applyFilter("all");

  // --- Carrusel de capturas dentro de la tarjeta de CHARVIS ---
  const carousel = document.querySelector("[data-carousel]");
  let currentIndex = 0;

  function renderSlide(index, shouldTrack = false) {
    if (!carousel) return;
    const imgEl = carousel.querySelector(".carousel-img");
    const captionEl = carousel.querySelector("[data-carousel-caption]");
    const counterEl = carousel.querySelector("[data-carousel-counter]");
    const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
    const expandBtn = document.querySelector("[data-charvis-open-current]");

    const total = dots.length;
    if (!total || !imgEl) return;

    currentIndex = ((index % total) + total) % total;
    const activeDot = dots[currentIndex];

    const src = activeDot.dataset.src || "";
    const title = activeDot.dataset.title || `CHARVIS 1.0 (${currentIndex + 1}/${total})`;
    const caption = activeDot.dataset.caption || `${currentIndex + 1} / ${total}`;

    imgEl.src = src;
    imgEl.alt = title;
    if (captionEl) captionEl.textContent = caption;
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${total}`;

    dots.forEach((dot, idx) => {
      const isSelected = idx === currentIndex;
      dot.classList.toggle("active", isSelected);
      dot.setAttribute("aria-selected", String(isSelected));
    });

    if (expandBtn) {
      expandBtn.dataset.mediaSrc = src;
      expandBtn.dataset.mediaTitle = title;
    }

    if (shouldTrack) {
      trackEvent("cambiar_captura_charvis", {
        captura_numero: currentIndex + 1,
        captura_src: src,
      });
    }
  }

  if (carousel) {
    renderSlide(0, false);
  }

  // --- Visor Modal de Imágenes, Videos y Detalles ---
  const modal = document.getElementById("mediaModal");
  const modalTitle = document.getElementById("mediaModalTitle");
  const modalBody = document.getElementById("mediaModalBody");
  const modalClose = document.getElementById("mediaModalClose");

  function openMediaModal({ type, src, templateId, title }) {
    if (!modal || !modalBody) return;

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
      const img = document.createElement("img");
      img.src = src;
      img.alt = title || "Captura de proyecto";
      modalBody.appendChild(img);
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

    modalBody.innerHTML = "";
    modalBody.classList.remove("is-details-view");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (event) => {
    // Flecha anterior del carrusel
    const prevTrigger = event.target.closest("[data-carousel-prev]");
    if (prevTrigger) {
      event.preventDefault();
      renderSlide(currentIndex - 1, true);
      return;
    }

    // Flecha siguiente del carrusel
    const nextTrigger = event.target.closest("[data-carousel-next]");
    if (nextTrigger) {
      event.preventDefault();
      renderSlide(currentIndex + 1, true);
      return;
    }

    // Puntos indicadores del carrusel
    const dotTrigger = event.target.closest(".carousel-dot");
    if (dotTrigger && carousel) {
      event.preventDefault();
      const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
      const idx = dots.indexOf(dotTrigger);
      if (idx !== -1) {
        renderSlide(idx, true);
      }
      return;
    }

    // Botones de abrir modal (imágenes, videos, detalles)
    const trigger = event.target.closest(
      ".btn-media[data-media-src], .btn-media[data-template-id]"
    );
    if (trigger) {
      event.preventDefault();
      if (trigger.dataset.trackEvent) {
        trackEvent(trigger.dataset.trackEvent);
      }
      openMediaModal({
        type: trigger.dataset.mediaType,
        src: trigger.dataset.mediaSrc,
        templateId: trigger.dataset.templateId,
        title: trigger.dataset.mediaTitle,
      });
      return;
    }

    if (event.target.closest("[data-close-modal]")) {
      closeMediaModal();
      return;
    }

    const tracked = event.target.closest("[data-track-event]");
    if (tracked && !tracked.classList.contains("filter-btn") && !tracked.matches("a[data-filter]")) {
      trackEvent(tracked.dataset.trackEvent);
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