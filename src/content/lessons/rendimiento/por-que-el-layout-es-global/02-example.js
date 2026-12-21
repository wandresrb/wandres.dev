function medirDocumentoCompleto() {
  // 1. Dejar el arbol limpio para no medir suciedad ajena.
  document.body.offsetHeight;

  // 2. Invalidar todo: cambiar el tamano de fuente de la raiz obliga a
  //    recalcular estilo y layout de cada caja del documento.
  const anterior = document.documentElement.style.fontSize;
  document.documentElement.style.fontSize = '16.001px';

  // 3. Forzar la resolucion y cronometrarla.
  const t0 = performance.now();
  document.body.offsetHeight;
  const t1 = performance.now();

  document.documentElement.style.fontSize = anterior;
  document.body.offsetHeight;

  return {
    ms: +(t1 - t0).toFixed(2),
    nodos: document.querySelectorAll('*').length,
  };
}

console.log(medirDocumentoCompleto());
