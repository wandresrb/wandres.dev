function medirRenderInicial() {
  // Fuerza estilo, layout y la preparacion del pintado del documento.
  const t0 = performance.now();
  document.body.getBoundingClientRect();
  const t1 = performance.now();
  return +(t1 - t0).toFixed(1);
}

// Ejecuta con y sin la clase que aplica content-visibility, recargando
// entre medidas. El navegador cachea demasiado como para fiarse de
// medir las dos versiones en la misma carga.
console.log(medirRenderInicial(), 'ms');
