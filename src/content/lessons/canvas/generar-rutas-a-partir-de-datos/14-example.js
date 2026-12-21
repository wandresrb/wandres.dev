// Eliminar puntos que caen en el mismo pixel
function reducir(puntos, umbral = 0.5) {
  const out = [puntos[0]];
  for (let i = 1; i < puntos.length; i++) {
    const u = out[out.length - 1];
    if (Math.abs(puntos[i].x - u.x) >= umbral ||
        Math.abs(puntos[i].y - u.y) >= umbral) {
      out.push(puntos[i]);
    }
  }
  return out;
}
