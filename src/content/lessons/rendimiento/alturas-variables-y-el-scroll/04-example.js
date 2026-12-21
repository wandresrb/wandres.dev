function calcularRango() {
  const arriba = contenedor.scrollTop;
  const alto = contenedor.clientHeight;
  const primera = indice.indiceEn(arriba);
  let ultima = primera;
  let acumulado = indice.offset(primera);
  while (ultima < indice.n - 1 && acumulado < arriba + alto) {
    acumulado += indice.alto[ultima];
    ultima++;
  }
  return {
    inicio: Math.max(0, primera - margen),
    fin: Math.min(indice.n - 1, ultima + margen),
  };
}
