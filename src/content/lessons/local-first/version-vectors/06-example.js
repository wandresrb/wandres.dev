// La replica B recibe el resumen de A y calcula que le falta
function calcularDelta(operaciones, vvRemoto) {
  return operaciones.filter((op) => op.contador > (vvRemoto[op.replica] ?? 0));
}

// Un intercambio completo son dos resumenes y dos deltas
function sincronizar(a, b) {
  const paraB = calcularDelta(a.log, b.vv);
  const paraA = calcularDelta(b.log, a.vv);
  return { paraA, paraB };
}
