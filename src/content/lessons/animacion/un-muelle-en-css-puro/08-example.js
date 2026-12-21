/**
 * Genera una funcion de suavizado linear() que reproduce la respuesta
 * al escalon de un muelle amortiguado, y su duracion natural en ms.
 */
function muelle({
  rigidez = 180,
  amortiguacion = 20,
  masa = 1,
  precision = 0.002,   // umbral de reposo
  puntos = 40,
  decimales = 4,
} = {}) {
  const w0 = Math.sqrt(rigidez / masa);
  const z = amortiguacion / (2 * Math.sqrt(rigidez * masa));

  let x;
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    x = (t) =>
      1 - Math.exp(-z * w0 * t) *
        (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
  } else if (z === 1) {
    x = (t) => 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  } else {
    const s = Math.sqrt(z * z - 1);
    const r1 = -w0 * (z - s);
    const r2 = -w0 * (z + s);
    x = (t) =>
      1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  }

  // Duracion natural: ultimo instante en que el error supera la precision.
  const paso = 1 / 480;
  let T = 0;
  for (let t = 0; t <= 20; t += paso) {
    if (Math.abs(1 - x(t)) > precision) T = t;
  }
  T += paso;

  // Muestreo uniforme sobre la duracion natural.
  const r = (v) => Number(v.toFixed(decimales));
  const valores = [];
  for (let i = 0; i < puntos; i++) {
    const frac = i / (puntos - 1);
    valores.push(i === 0 ? 0 : i === puntos - 1 ? 1 : r(x(frac * T)));
  }

  return {
    easing: `linear(${valores.join(', ')})`,
    duracion: Math.round(T * 1000),
    z: r(z),
    w0: r(w0),
  };
}

const m = muelle({ rigidez: 180, amortiguacion: 20 });
console.log(m.duracion, 'ms');
console.log(m.easing);
