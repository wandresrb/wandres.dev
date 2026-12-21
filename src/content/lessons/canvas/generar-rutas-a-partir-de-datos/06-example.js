function lineaConHuecos(puntos, definido = p => p.y != null && Number.isFinite(p.y)) {
  const tramos = [];
  let actual = [];
  for (const p of puntos) {
    if (definido(p)) actual.push(p);
    else if (actual.length) { tramos.push(actual); actual = []; }
  }
  if (actual.length) tramos.push(actual);
  return tramos.map(lineaCompacta).join('');
}
