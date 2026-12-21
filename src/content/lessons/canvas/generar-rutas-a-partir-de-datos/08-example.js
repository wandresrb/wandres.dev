function area(puntos, y0) {
  if (puntos.length === 0) return '';
  const arriba = puntos.map(p => `${r(p.x)} ${r(p.y)}`).join(' ');
  const abajo = [...puntos].reverse()
    .map(p => `${r(p.x)} ${r(y0)}`).join(' ');
  return `M${arriba}L${abajo}Z`;
}
