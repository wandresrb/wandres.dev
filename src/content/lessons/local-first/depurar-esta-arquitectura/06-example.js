// Grabar la entrada del worker durante una sesion de diagnostico
const cinta = [];
self.addEventListener('message', ({ data }) => {
  if (GRABANDO) cinta.push({ n: cinta.length, data: structuredClone(data) });
});

// Reproducir contra un worker limpio y una copia del fichero
async function reproducir(cinta) {
  for (const paso of cinta) {
    worker.postMessage(paso.data);
    await unaVuelta();            // respetar el orden, un mensaje por turno
  }
}
