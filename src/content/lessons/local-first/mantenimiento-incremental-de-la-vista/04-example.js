// La regla de los tres terminos, con los indices de ambos lados sostenidos aparte
function deltaUnion(dIzq, dDer, idxIzq, idxDer) {
  const salida = [];
  for (const c of dIzq) salida.push(...casar(c, idxDer));   // delta contra el lado derecho entero
  for (const c of dDer) salida.push(...casar(c, idxIzq));   // el lado izquierdo entero contra el delta
  for (const c of dIzq) salida.push(...casar(c, dDer));     // delta contra delta, para no contar de menos
  aplicar(idxIzq, dIzq);                                    // y solo despues se actualizan los indices
  aplicar(idxDer, dDer);
  return salida;
}
