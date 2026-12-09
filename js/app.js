const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.card');
const sections = document.querySelectorAll('.filter-section');
const filterCount = document.getElementById('filterCount');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    // 1. Marcar botón activo
    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');

    const selectedCategory = button.dataset.filter;
    let visibleCards = 0;

    // 2. Mostrar u ocultar cada tarjeta según su categoría
    cards.forEach((card) => {
      const matches = selectedCategory === 'all' || card.dataset.category === selectedCategory;
      card.classList.toggle('is-hidden', !matches);
      if (matches) visibleCards++;
    });

    // 3. Ocultar una sección completa si no tiene tarjetas visibles en ese filtro
    sections.forEach((section) => {
      const hasVisible = section.querySelectorAll('.card:not(.is-hidden)').length > 0;
      section.classList.toggle('is-hidden', !hasVisible);
    });

    // 4. Actualizar contador
    filterCount.textContent =
      visibleCards === 1
        ? 'Mostrando 1 elemento'
        : `Mostrando ${visibleCards} elementos`;
  });
});