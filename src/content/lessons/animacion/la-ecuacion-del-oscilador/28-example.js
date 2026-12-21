// Solucion analitica del oscilador amortiguado.
// Devuelve una funcion t -> {x, v} valida para cualquier t >= 0.
function resolverMuelle({ objetivo = 0, x0 = 1, v0 = 0, omega0 = 12, zeta = 0.4 }) {
  const u0 = x0 - objetivo;

  if (zeta < 1) {
    const wd = omega0 * Math.sqrt(1 - zeta * zeta);
    const A = u0;
    const B = (v0 + zeta * omega0 * u0) / wd;
    return (t) => {
      const env = Math.exp(-zeta * omega0 * t);
      const c = Math.cos(wd * t), s = Math.sin(wd * t);
      const u = env * (A * c + B * s);
      const du = env * ((B * wd - zeta * omega0 * A) * c
                      - (A * wd + zeta * omega0 * B) * s);
      return { x: objetivo + u, v: du };
    };
  }

  if (zeta === 1) {
    const A = u0;
    const B = v0 + omega0 * u0;
    return (t) => {
      const env = Math.exp(-omega0 * t);
      return { x: objetivo + (A + B * t) * env, v: (B - omega0 * (A + B * t)) * env };
    };
  }

  const raiz = omega0 * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * omega0 + raiz;
  const r2 = -zeta * omega0 - raiz;
  const A = (v0 - r2 * u0) / (r1 - r2);
  const B = (r1 * u0 - v0) / (r1 - r2);
  return (t) => ({
    x: objetivo + A * Math.exp(r1 * t) + B * Math.exp(r2 * t),
    v: A * r1 * Math.exp(r1 * t) + B * r2 * Math.exp(r2 * t),
  });
}

// Un muelle que arranca a 200px del objetivo, en reposo.
const muelle = resolverMuelle({ x0: 200, v0: 0, omega0: 14.14, zeta: 0.5 });
console.log(muelle(0).x.toFixed(2));    // 200.00
console.log(muelle(0.25).x.toFixed(2)); // -32.46  (ya ha pasado de largo)
console.log(muelle(1).x.toFixed(2));    // 0.13    (practicamente en reposo)
