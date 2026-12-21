function lineaCompacta(puntos) {
  if (puntos.length === 0) return '';
  const cabeza = `M${r(puntos[0].x)} ${r(puntos[0].y)}`;
  if (puntos.length === 1) return cabeza;
  const resto = puntos.slice(1)
    .map(p => `${r(p.x)} ${r(p.y)}`)
    .join(' ');
  return `${cabeza}L${resto}`;
}
