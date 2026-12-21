const panel = document.querySelector('.panel-grafico');
let animando = false;
let id = 0;

function bucle() {
  dibujarFotograma(panel.querySelector('canvas'));
  id = requestAnimationFrame(bucle);
}

panel.addEventListener('contentvisibilityautostatechange', (evento) => {
  if (evento.skipped) {
    cancelAnimationFrame(id);
    animando = false;
  } else if (!animando) {
    animando = true;
    id = requestAnimationFrame(bucle);
  }
});

// Estado inicial: puede que ya naciera saltado.
if (!panel.checkVisibility({ contentVisibilityAuto: true })) {
  panel.dispatchEvent(
    new Event('contentvisibilityautostatechange')
  );
}
