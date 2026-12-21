function abrirDesdeNone(el) {
  el.style.display = 'block';
  el.style.height = 'auto';
  const destino = el.getBoundingClientRect().height;
  el.style.height = '0px';
  el.style.overflow = 'hidden';
  return el.animate(
    [{ height: '0px' }, { height: `${destino}px` }],
    { duration: DURACION, easing: CURVA }
  ).finished.then(() => {
    el.style.height = 'auto';
    el.style.overflow = '';
  });
}
