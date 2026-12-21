// datos.js  (una sola instancia para todo el origen)
const clientes = new Set();
const conexion = abrirWebSocketUnico();     // una sola, no una por pestana

self.onconnect = (evento) => {
  const port = evento.ports[0];
  clientes.add(port);

  port.onmessage = (e) => atender(port, e.data);   // asignar onmessage lo arranca
  port.postMessage({ tipo: 'bienvenida', clientes: clientes.size });
};

function difundir(mensaje) {
  for (const p of clientes) p.postMessage(mensaje);
}
