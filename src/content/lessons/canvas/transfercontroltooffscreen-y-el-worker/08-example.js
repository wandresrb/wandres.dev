const offscreen = canvas.transferControlToOffscreen();
worker.postMessage({ tipo: 'init', lienzo: offscreen }, [offscreen]);
