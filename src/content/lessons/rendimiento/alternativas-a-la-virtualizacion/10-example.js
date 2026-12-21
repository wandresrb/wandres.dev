// hilo principal
const worker = new Worker(new URL('./worker-datos.js', import.meta.url), {
  type: 'module',
});

worker.onmessage = ({ data }) => {
  if (data.tipo === 'resultado') {
    lista.cambiarTotal(data.indices.length);
    indicesVisibles = data.indices;
  }
};

entrada.addEventListener('input', () => {
  worker.postMessage({ tipo: 'filtrar', consulta: entrada.value });
});
