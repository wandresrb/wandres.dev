function actualizar(mundo, dtMs) {
  const dt = dtMs / 1000;                     // a partir de aqui, segundos
  for (const c of mundo.cuerpos) {
    c.vy += 980 * dt;                          // gravedad en px por segundo al cuadrado
    c.x += c.vx * dt;
    c.y += c.vy * dt;
  }
  mundo.angulo += Math.PI * 0.5 * dt;          // media vuelta por segundo
}
