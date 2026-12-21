// Coste aproximado en hilo principal a partir del Resource Timing.
// El multiplicador se calibra midiendo un script conocido en el
// dispositivo objetivo; 1 es un portatil, 4 un movil de gama media,
// 8 o mas gama baja.
function costeAproximado(multiplicador = 4) {
  const porOrigen = new Map();

  for (const r of performance.getEntriesByType('resource')) {
    if (r.initiatorType !== 'script' && !r.name.endsWith('.js')) continue;
    const origen = new URL(r.name).origin;
    if (origen === location.origin) continue;

    const kb = (r.decodedBodySize || r.transferSize || 0) / 1024;
    const actual = porOrigen.get(origen) || { kb: 0, peticiones: 0 };
    actual.kb += kb;
    actual.peticiones += 1;
    porOrigen.set(origen, actual);
  }

  return [...porOrigen.entries()]
    .map(([origen, d]) => ({
      origen,
      peticiones: d.peticiones,
      kb: Math.round(d.kb),
      // 1 ms por KB de JS en gama media es el orden de magnitud.
      msEstimados: Math.round(d.kb * multiplicador),
    }))
    .sort((a, b) => b.msEstimados - a.msEstimados);
}

console.table(costeAproximado(4));
