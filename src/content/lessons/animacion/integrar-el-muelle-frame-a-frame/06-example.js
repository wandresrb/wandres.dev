// Euler semi-implicito, tambien llamado simplectico o de Cromer.
function paso(s, objetivo, k, c, m, dt) {
  const a = (-k * (s.x - objetivo) - c * s.v) / m;
  const v = s.v + a * dt;     // primero la velocidad
  const x = s.x + v * dt;     // y se usa la NUEVA para la posicion
  return { x, v };
}
