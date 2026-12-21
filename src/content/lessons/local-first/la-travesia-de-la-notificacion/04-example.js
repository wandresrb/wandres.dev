const UMBRAL = 200;   // decision de diseno propia, calibrada con tus transacciones reales

function resumir(pendiente, version) {
  const tablas = {};
  for (const [tabla, claves] of pendiente) {
    tablas[tabla] = claves.size > UMBRAL
      ? { todo: true }                        // degradacion: la tabla cambio, sin detalle
      : { claves: [...claves] };
  }
  return { tipo: 'cambio', version, tablas };
}
