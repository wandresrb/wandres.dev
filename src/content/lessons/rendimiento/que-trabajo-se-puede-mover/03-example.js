// hilo principal
const trabajador = new Worker(new URL('./datos.worker.js', import.meta.url), { type: 'module' });
const pendientes = new Map();
let siguienteId = 0;

trabajador.addEventListener('message', (e) => {
  const { id, ok, datos, error } = e.data;
  const p = pendientes.get(id);
  if (!p) return;
  pendientes.delete(id);
  ok ? p.resolver(datos) : p.rechazar(new Error(error));
});

export function pedirDatos(url) {
  const id = siguienteId++;
  return new Promise((resolver, rechazar) => {
    pendientes.set(id, { resolver, rechazar });
    trabajador.postMessage({ id, url });
  });
}
