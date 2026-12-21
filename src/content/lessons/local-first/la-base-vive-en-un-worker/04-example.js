// hilo principal: cliente
const worker = new Worker('/db.worker.js', { type: 'module' });
const pendientes = new Map();
let siguiente = 0;

worker.onmessage = ({ data }) => {
  const p = pendientes.get(data.id);
  if (!p) return;
  pendientes.delete(data.id);
  data.error ? p.reject(new Error(data.error)) : p.resolve(data.filas);
};

export function consultar(sql, params = []) {
  const id = ++siguiente;
  return new Promise((resolve, reject) => {
    pendientes.set(id, { resolve, reject });
    worker.postMessage({ id, sql, params });
  });
}
