function medidas(anchoTotal, altoTotal, margen = { arriba: 16, dcha: 16, abajo: 32, izda: 48 }) {
  return {
    margen,
    ancho: Math.max(0, anchoTotal - margen.izda - margen.dcha),
    alto:  Math.max(0, altoTotal  - margen.arriba - margen.abajo),
  };
}
