function banda(puntos) {
  // cada punto tiene x, y0, y1
  const arriba = puntos.map(p => `${r(p.x)} ${r(p.y1)}`).join(' ');
  const abajo = [...puntos].reverse()
    .map(p => `${r(p.x)} ${r(p.y0)}`).join(' ');
  return `M${arriba}L${abajo}Z`;
}
