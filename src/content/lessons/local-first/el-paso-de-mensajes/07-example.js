// un identificador por peticion y un mapa de promesas pendientes
const pendientes = new Map();
let siguiente = 0;

worker.onmessage = ({ data }) => {
  const p = pendientes.get(data.id);
  if (!p) return;
  pendientes.delete(data.id);
  data.error ? p.reject(new Error(data.error)) : p.resolve(data.valor);
};

export function preguntar(op) {
  const id = ++siguiente;
  return new Promise((resolve, reject) => {
    pendientes.set(id, { resolve, reject });
    worker.postMessage({ id, op });
  });
}
