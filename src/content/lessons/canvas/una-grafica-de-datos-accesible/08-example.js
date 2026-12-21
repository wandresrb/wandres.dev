const puntos = [...grupo.querySelectorAll('[role="listitem"]')];
let activo = 0;
grupo.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  activo = (activo + (e.key === 'ArrowRight' ? 1 : -1) + puntos.length) % puntos.length;
  puntos[activo].focus();
});
