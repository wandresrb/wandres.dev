// dentro del worker, alrededor del calculo
const t0 = performance.now();
const r = calcular(datos);
self.postMessage({ r, msDentro: performance.now() - t0 });
