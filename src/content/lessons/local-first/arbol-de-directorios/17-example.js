// Delegar el subárbol a un worker: la capacidad viaja con el mensaje.
const propietario = new Worker('/almacen.js', { type: 'module' });
propietario.postMessage({ tipo: 'adoptar', dir: datos });
