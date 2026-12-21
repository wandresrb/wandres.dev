let lote = [];
let programado = false;
let siguiente = 0;
const pendientes = new Map();

export function pedir(op) {
  return new Promise((resolve, reject) => {
    lote.push({ op, resolve, reject });
    if (programado) return;
    programado = true;
    queueMicrotask(() => {
      const envio = lote;
      lote = [];
      programado = false;
      const id = ++siguiente;
      pendientes.set(id, envio);
      worker.postMessage({ id, ops: envio.map((e) => e.op) });
    });
  });
}
