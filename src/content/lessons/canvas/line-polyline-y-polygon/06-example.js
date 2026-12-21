function puntos(pares) {
  if (pares.length % 2 !== 0) throw new Error('lista de coordenadas impar');
  return pares.join(' ');
}
