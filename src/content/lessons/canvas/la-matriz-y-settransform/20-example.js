function interpolarVista(a, b, t) {
  const s = t * t * (3 - 2 * t);       // suavizado
  return {
    x: a.x + (b.x - a.x) * s,
    y: a.y + (b.y - a.y) * s,
    // La escala se interpola en escala logaritmica: un zoom de 1 a 100
    // debe pasar por 10 en la mitad, no por 50.
    escala: Math.exp(Math.log(a.escala) + (Math.log(b.escala) - Math.log(a.escala)) * s),
  };
}
