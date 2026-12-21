function puntoEn(d, fraccion) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const largo = p.getTotalLength();
  const punto = p.getPointAtLength(largo * fraccion);
  // Aproximar la tangente con un punto muy cercano
  const siguiente = p.getPointAtLength(Math.min(largo, largo * fraccion + 0.5));
  return { x: punto.x, y: punto.y,
           angulo: Math.atan2(siguiente.y - punto.y, siguiente.x - punto.x) };
}
