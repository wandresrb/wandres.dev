// La caja tiene en CSS: animation: latido 1s infinite;
// Esta animacion WAAPI sobre la misma propiedad se impone.
caja.animate([{ opacity: 1 }, { opacity: 0 }], {
  duration: 600,
  fill: 'forwards',
});
