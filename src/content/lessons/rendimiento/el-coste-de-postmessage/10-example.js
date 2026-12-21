// dentro del worker
let ultimoAviso = 0;
for (let i = 0; i < total; i++) {
procesar(i);
const ahora = performance.now();
if (ahora - ultimoAviso > 150) {
    self.postMessage({ tipo: 'progreso', hechos: i, total });
    ultimoAviso = ahora;
}
}
self.postMessage({ tipo: 'fin', total });
