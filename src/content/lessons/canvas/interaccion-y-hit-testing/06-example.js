const marcas = datos.map(d => ({ d, ruta: rutaDe(d) }));

function acierto(x, y) {
  // Al reves: la ultima dibujada esta encima
  for (let i = marcas.length - 1; i >= 0; i--) {
    if (ctx.isPointInPath(marcas[i].ruta, x, y)) return marcas[i].d;
  }
  return null;
}
