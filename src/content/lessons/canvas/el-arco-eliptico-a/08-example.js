// Sector de anillo. Angulos en radianes, 0 = tres en punto, creciente horario.
function sectorAnillo(cx, cy, rInt, rExt, a0, a1) {
  const p = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const grande = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  const [x0, y0] = p(rExt, a0);
  const [x1, y1] = p(rExt, a1);
  const [x2, y2] = p(rInt, a1);
  const [x3, y3] = p(rInt, a0);
  return [
    `M ${x0} ${y0}`,
    `A ${rExt} ${rExt} 0 ${grande} 1 ${x1} ${y1}`,
    `L ${x2} ${y2}`,
    `A ${rInt} ${rInt} 0 ${grande} 0 ${x3} ${y3}`,
    'Z',
  ].join(' ');
}

// Un sector del 30 por ciento empezando arriba
const inicio = -Math.PI / 2;
sectorAnillo(100, 100, 40, 70, inicio, inicio + 0.3 * 2 * Math.PI);
