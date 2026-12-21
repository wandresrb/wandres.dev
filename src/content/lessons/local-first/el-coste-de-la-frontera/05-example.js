// coste marginal: cuanto cuesta el TAMANO frente al numero de mensajes
for (const filas of [10, 100, 1000, 10_000]) {
  const carga = Array.from({ length: filas }, (_, i) => ({ id: i, v: 'x' }));
  const t = performance.now();
  structuredClone(carga);
  console.log(filas, 'filas ->', (performance.now() - t).toFixed(3), 'ms');
}
