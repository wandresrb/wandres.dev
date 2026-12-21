// Esto NO sobrevive entre eventos: el ambito global puede reconstruirse
let cacheEnMemoria = new Map();
let conexionAbierta = null;

self.addEventListener('fetch', (e) => {
  // Solo mientras la promesa de respondWith siga pendiente hay vida garantizada
  e.respondWith(responder(e.request));
});

self.addEventListener('message', (e) => {
  // waitUntil extiende la vida durante ese evento, no mas alla
  e.waitUntil(procesar(e.data));
});
