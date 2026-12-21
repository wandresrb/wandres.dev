document.addEventListener('visibilitychange', () => {
  worker.postMessage({ tipo: document.hidden ? 'pausa' : 'reanudar' });
});
