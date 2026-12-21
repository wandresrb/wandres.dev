// Euler explicito. NO uses esto.
function pasoExplicito(s, objetivo, k, c, m, dt) {
  const a = (-k * (s.x - objetivo) - c * s.v) / m;
  const x = s.x + s.v * dt;   // usa la velocidad VIEJA
  const v = s.v + a * dt;
  return { x, v };
}
