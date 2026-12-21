// Hilo principal
const canvas = document.getElementById('c');
const offscreen = canvas.transferControlToOffscreen();
const worker = new Worker('/render.js', { type: 'module' });
worker.postMessage({ tipo: 'init', lienzo: offscreen }, [offscreen]);
