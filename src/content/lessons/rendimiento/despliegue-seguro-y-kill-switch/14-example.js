// En el worker.
self.addEventListener('message', (evento) => {
  if (evento.data?.tipo === 'VERSION') {
    evento.source.postMessage({ tipo: 'VERSION', version: VERSION });
  }
});
