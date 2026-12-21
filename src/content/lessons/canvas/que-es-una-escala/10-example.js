function masCercano(datos, valorX) {
  let lo = 0, hi = datos.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (datos[mid].x < valorX) lo = mid + 1; else hi = mid;
  }
  const a = datos[Math.max(0, lo - 1)], b = datos[lo];
  return Math.abs(a.x - valorX) <= Math.abs(b.x - valorX) ? a : b;
}

lienzo.addEventListener('pointermove', (e) => {
  const caja = lienzo.getBoundingClientRect();
  const valorX = x.invert(e.clientX - caja.left - margen.izda);
  const punto = masCercano(datos, valorX);
  mostrarTooltip(punto);
});
