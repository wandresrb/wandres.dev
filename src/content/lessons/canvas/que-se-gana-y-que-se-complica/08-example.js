// Punto de entrada portable en los empaquetadores modernos
const worker = new Worker(new URL('./render.js', import.meta.url), { type: 'module' });
worker.onerror = e => console.error('El worker de dibujo fallo:', e.message);
