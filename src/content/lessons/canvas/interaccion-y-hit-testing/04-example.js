svg.addEventListener('pointerover', (e) => {
  const marca = e.target.closest('[data-clave]');
  if (marca) mostrarTooltip(marca.dataset.clave);
});
