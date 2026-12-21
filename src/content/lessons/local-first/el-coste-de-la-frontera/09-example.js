// el worker produce al ritmo al que tu consumes, no mas rapido
const { readable, writable } = new TransformStream();
worker.postMessage({ tipo: 'exportar', writable }, [writable]);

for await (const trozo of readable) {
  await escribirEnDisco(trozo);
}
