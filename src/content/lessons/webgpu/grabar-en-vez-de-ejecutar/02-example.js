// hilo principal: cede el canvas y se olvida
const offscreen = canvas.transferControlToOffscreen();
const worker = new Worker('./render.js', { type: 'module' });
worker.postMessage({ canvas: offscreen }, [offscreen]);
