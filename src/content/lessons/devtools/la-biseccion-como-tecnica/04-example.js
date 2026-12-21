// Comprobacion binaria para bisecar un problema de rendimiento
async function elBugEstaPresente() {
  // 1. Estado limpio: la comprobacion no debe depender de la anterior
  localStorage.clear();
  sessionStorage.clear();
  const caches_ = await caches.keys();
  await Promise.all(caches_.map(c => caches.delete(c)));

  // 2. Provocar el escenario, siempre igual
  const t0 = performance.now();
  await accionQueSospechas();
  const duracion = performance.now() - t0;

  // 3. Decision binaria con un umbral claramente por encima del ruido
  const UMBRAL_MS = 800;
  const presente = duracion > UMBRAL_MS;
  console.log(duracion.toFixed(0) + ' ms ->', presente ? 'BUG PRESENTE' : 'ok');
  return presente;
}

async function accionQueSospechas() {
  // Sustituir por el flujo real. Debe ser identico en cada ejecucion.
  document.querySelector('[data-test="abrir-lista"]')?.click();
  await new Promise(r => setTimeout(r, 50));
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
}

// Ejecutarla varias veces antes de bisecar, para conocer su fiabilidad
async function validarLaComprobacion(veces = 5) {
  const resultados = [];
  for (let i = 0; i < veces; i++) resultados.push(await elBugEstaPresente());
  const todosIguales = resultados.every(r => r === resultados[0]);
  console.log(todosIguales
    ? 'La comprobacion es estable. Se puede bisecar.'
    : 'La comprobacion es inestable. Bisecar con ella dara un resultado aleatorio.');
  return todosIguales;
}
