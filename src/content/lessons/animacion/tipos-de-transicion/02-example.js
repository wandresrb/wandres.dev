document.startViewTransition({
  update: () => aplicarNavegacion(url),
  types: ['navegacion', 'adelante'],
});
