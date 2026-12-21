// Patron con retroceso para motores que aun no lo tienen.
function cederElHilo() {
  if (globalThis.scheduler?.yield) return scheduler.yield();
  return new Promise((resolver) => setTimeout(resolver, 0));
}

async function procesar(elementos) {
  let ultimoCorte = performance.now();
  for (const elemento of elementos) {
    trabajoCaro(elemento);
    // Cede cada vez que llevas 40 ms seguidos, no cada N elementos:
    // el numero de elementos no predice el tiempo.
    if (performance.now() - ultimoCorte > 40) {
      await cederElHilo();
      ultimoCorte = performance.now();
    }
  }
}
