function muelleLinear({ zeta = 0.5, omega0 = 14.14, puntos = 24, epsilon = 0.001 }) {
  if (zeta >= 1) throw new Error('Este generador cubre el caso subamortiguado');

  const wd = omega0 * Math.sqrt(1 - zeta * zeta);
  const B  = (zeta * omega0) / wd;
  const u  = (t) => Math.exp(-zeta * omega0 * t) * (Math.cos(wd * t) + B * Math.sin(wd * t));

  // Duracion: ultimo instante en que la deformacion supera el umbral.
  let dur = 0;
  for (let t = 10; t > 0; t -= 0.001) {
    if (Math.abs(u(t)) > epsilon) { dur = t; break; }
  }

  const vals = [];
  for (let i = 0; i <= puntos; i++) {
    const t = (i / puntos) * dur;
    vals.push(Number((1 - u(t)).toFixed(4)));
  }
  // Clavar los extremos: evita el error de redondeo en 0 y en 1.
  vals[0] = 0;
  vals[puntos] = 1;

  return { css: `linear(${vals.join(', ')})`, duracion: dur };
}

const r = muelleLinear({ zeta: 0.5, omega0: 14.14, puntos: 24 });
console.log(r.duracion.toFixed(3));  // 0.898
console.log(r.css);
