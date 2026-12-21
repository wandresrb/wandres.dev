const r = (n, d = 2) => Number(n.toFixed(d));

function linea(puntos) {
  if (puntos.length === 0) return '';
  let d = `M${r(puntos[0].x)} ${r(puntos[0].y)}`;
  for (let i = 1; i < puntos.length; i++) {
    d += `L${r(puntos[i].x)} ${r(puntos[i].y)}`;
  }
  return d;
}
