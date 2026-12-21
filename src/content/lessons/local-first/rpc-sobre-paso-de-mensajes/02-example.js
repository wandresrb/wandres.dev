// Cliente: el hilo principal
const pendientes = new Map();
let siguiente = 0;

worker.addEventListener('message', ({ data }) => {
  if (data.tipo !== 'respuesta') return;   // los avisos van por otro camino
  const p = pendientes.get(data.id);
  if (!p) return;                          // respuesta tardia o duplicada
  pendientes.delete(data.id);
  data.error ? p.reject(reconstruir(data.error)) : p.resolve(data.valor);
});

export function llamar(metodo, args) {
  const id = ++siguiente;
  return new Promise((resolve, reject) => {
    pendientes.set(id, { resolve, reject });
    worker.postMessage({ tipo: 'peticion', id, metodo, args });
  });
}
