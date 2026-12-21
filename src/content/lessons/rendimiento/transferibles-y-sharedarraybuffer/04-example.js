// procesar.worker.js
self.addEventListener('message', (e) => {
  const { id, buffer, ganancia } = e.data;
  const muestras = new Float32Array(buffer);

  // Se procesa en el sitio, sin asignar memoria nueva
  for (let i = 0; i < muestras.length; i++) {
    muestras[i] = Math.tanh(muestras[i] * ganancia);
  }

  // Se devuelve el mismo buffer, transferido otra vez
  self.postMessage({ id, buffer }, [buffer]);
});
