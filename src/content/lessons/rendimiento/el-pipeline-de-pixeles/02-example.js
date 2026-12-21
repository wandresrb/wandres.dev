// Pega esto en la consola con una animacion visible en pantalla
function bloquear(ms) {
const fin = performance.now() + ms;
while (performance.now() < fin) { /* ocupar el hilo principal */ }
}

setTimeout(() => bloquear(2000), 500);
