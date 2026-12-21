const ro = new ResizeObserver(entradas => {
  for (const entrada of entradas) {
    // entrada.target es el elemento; las cajas vienen en las propiedades
  }
});
ro.observe(canvas);
