// El experimento completo, sin migrar nada
async function equilibrio(entrada, operacion) {
  const t0 = performance.now();
  const salida = operacion(entrada);
  const T = performance.now() - t0;

  const medir = (v) => {
    structuredClone(v);
    const a = performance.now();
    for (let i = 0; i < 20; i++) structuredClone(v);
    return (performance.now() - a) / 20;
  };

  const Se = medir(entrada);
  const Ss = medir(salida);

  const c = new MessageChannel();
  c.port2.onmessage = () => c.port2.postMessage(0);
  const b = performance.now();
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => { c.port1.onmessage = r; c.port1.postMessage(0); });
  }
  const V = (performance.now() - b) / 100;
  c.port1.close(); c.port2.close();

  console.log({ T, Se, Ss, V, ganancia: T - (Se + Ss + V) });
  return T - (Se + Ss + V);
}
