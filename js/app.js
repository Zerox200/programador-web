document.addEventListener("DOMContentLoaded", () => {
  // --- Seguimiento de eventos (Google Analytics si está activo) ---
  function trackEvent(eventName, extra = {}) {
    if (!eventName) return;
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, extra);
    }
  }

  // --- Contador de visitas en el pie de página ---
  // Guarda un conteo local por navegador y, si configuras un endpoint JSON propio,
  // puedes conectarlo aquí sin afectar la interfaz.
  const visitCounterEl = document.getElementById("visitCounter");
  function updateVisitCounter() {
    if (!visitCounterEl) return;
    try {
      const storageKey = "zerox200_portfolio_visits";
      const current = Number(localStorage.getItem(storageKey) || "0") + 1;
      localStorage.setItem(storageKey, String(current));
      visitCounterEl.textContent = `Tus visitas en este equipo: ${current}`;
    } catch (_) {
      visitCounterEl.textContent = "";
    }
  }
  updateVisitCounter();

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
      trackEvent("filtrar_proyectos", { categoria: btn.dataset.filter });
    });
  });

  applyFilter("all");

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
    const tracked = event.target.closest("[data-track-event]");
    if (tracked) {
      trackEvent(tracked.dataset.trackEvent);
    }

    const trigger = event.target.closest(
      ".btn-media[data-media-src], .btn-media[data-template-id]"
    );
    if (trigger) {
      event.preventDefault();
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