const canvas = document.getElementById('c');
const worker = new Worker('/render.js', { type: 'module' });
worker.postMessage({ tipo: 'init', lienzo: canvas.transferControlToOffscreen() },
                   [canvas.transferControlToOffscreen === undefined ? [] : []][0] ?? []);
