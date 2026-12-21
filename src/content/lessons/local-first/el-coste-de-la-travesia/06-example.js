// En el worker: mover en vez de copiar
const buf = empaquetarColumnas(filas);          // un ArrayBuffer
self.postMessage({ id, buf }, [buf]);           // transferencia, coste cero

// Aviso: tras transferirlo, 'buf' queda inutilizable en el worker
