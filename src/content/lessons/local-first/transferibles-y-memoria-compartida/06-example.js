if (!self.crossOriginIsolated) {
  throw new Error('sin aislamiento no hay SharedArrayBuffer');
}

const sab = new SharedArrayBuffer(1024);
const estado = new Int32Array(sab);

worker.postMessage(sab);   // ni copia ni transferencia: comparticion
