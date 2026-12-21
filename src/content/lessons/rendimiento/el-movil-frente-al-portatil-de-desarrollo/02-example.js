// Ejecuta esto en tu portatil y en el movil real. El cociente es tu factor.
function banco() {
  const t0 = performance.now();
  let acc = 0;
  const a = new Float64Array(200_000);
  for (let i = 0; i < a.length; i++) a[i] = Math.sin(i) * Math.cos(i * 0.5);
  for (let rep = 0; rep < 60; rep++) {
    for (let i = 0; i < a.length; i++) acc += a[i] * 1.000001;
  }
  return { ms: Math.round(performance.now() - t0), acc };
}
console.log(banco());
