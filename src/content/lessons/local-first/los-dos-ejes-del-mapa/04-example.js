// La tercera posicion del eje: sincronia dentro de un Worker dedicado
// worker.js
const raiz = await navigator.storage.getDirectory();
const manejador = await (await raiz.getFileHandle("datos.db", { create: true }))
  .createSyncAccessHandle(); // solo existe aqui, nunca en el hilo principal

const buffer = new DataView(new ArrayBuffer(4096));
manejador.read(buffer, { at: 0 });  // devuelve el dato, sin promesa
manejador.write(buffer, { at: 0 }); // bloquea este hilo, y no pasa nada
