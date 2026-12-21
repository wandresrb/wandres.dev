document.querySelectorAll('[data-tooltip]').forEach((disparador) => {
  const t = document.getElementById(disparador.getAttribute('aria-describedby'));
  const abrir = () => t.showPopover();
  const cerrar = () => t.hidePopover();
  disparador.addEventListener('pointerenter', abrir);
  disparador.addEventListener('pointerleave', cerrar);
  disparador.addEventListener('focus', abrir);
  disparador.addEventListener('blur', cerrar);
});
