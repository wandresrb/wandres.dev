fn aceleracionTotal(q: Particula, t: f32) -> vec3f {
  var fuerza = vec3f(0.0);

  fuerza += vec3f(0.0, -9.81, 0.0) * q.masa;      // gravedad: fuerza = m*g
  fuerza += atractor(q.pos, vec3f(0.0, 4.0, 0.0), 40.0);
  fuerza += vec3f(sin(t * 0.7), 0.0, cos(t * 0.4)) * 1.5;   // viento

  var a = fuerza / q.masa;
  a += curl(q.pos * 0.25 + vec3f(0.0, t * 0.2, 0.0)) * 6.0; // campo de velocidad
  a -= q.vel * 0.15;                                        // arrastre lineal
  return a;
}
