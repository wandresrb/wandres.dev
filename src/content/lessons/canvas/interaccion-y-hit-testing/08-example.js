const CELDA = 32;
const rejilla = new Map();
const clave = (x, y) => `${(x / CELDA) | 0},${(y / CELDA) | 0}`;

for (const m of marcas) {
  const k = clave(m.x, m.y);
  if (!rejilla.has(k)) rejilla.set(k, []);
  rejilla.get(k).push(m);
}

function cercano(x, y, radio = 8) {
  let mejor = null, mejorD = radio * radio;
  const cx = (x / CELDA) | 0, cy = (y / CELDA) | 0;
  for (let i = cx - 1; i <= cx + 1; i++) {
    for (let j = cy - 1; j <= cy + 1; j++) {
      for (const m of rejilla.get(`${i},${j}`) ?? []) {
        const dx = m.x - x, dy = m.y - y, d2 = dx * dx + dy * dy;
        if (d2 < mejorD) { mejorD = d2; mejor = m; }
      }
    }
  }
  return mejor;
}
