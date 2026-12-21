// El término fijo: muchas llamadas vacías.
const t0 = performance.now();
for (let i = 0; i < 1000; i++) await invoke('ping');
console.log('por llamada:', (performance.now() - t0) / 1000, 'ms');

// El proporcional: una llamada, cargas crecientes.
for (const n of [10, 1_000, 100_000]) {
  const t = performance.now();
  await invoke('carga', { n });
  console.log(n, 'elementos:', performance.now() - t, 'ms');
}
