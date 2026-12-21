function etiquetaDeterminista(e) { return "tag-" + e; }
const altas = new Set(), bajas = new Set();
altas.add(etiquetaDeterminista("leche"));
bajas.add(etiquetaDeterminista("leche"));
altas.add(etiquetaDeterminista("leche"));   // volver a anadir: misma etiqueta, ya muerta
console.log("etiqueta por elemento -> vive leche:",
  [...altas].some((t) => !bajas.has(t)));
