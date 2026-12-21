const r = (n, d = 2) => Number(n.toFixed(d));

function ruta(puntos) {
  return puntos
    .map((p, i) => `${i ? 'L' : 'M'}${r(p.x)} ${r(p.y)}`)
    .join('');
}
