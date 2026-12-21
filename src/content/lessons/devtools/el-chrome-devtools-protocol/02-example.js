// Cliente minimo del protocolo, ejecutable en Node contra un Chrome
// arrancado con la opcion de depuracion remota en el puerto 9222.
import WebSocket from 'ws';   // npm install ws

async function conectar(puerto = 9222) {
  const lista = await fetch(`http://localhost:${puerto}/json/list`).then(r => r.json());
  const pagina = lista.find(t => t.type === 'page');
  if (!pagina) throw new Error('No hay ninguna pestana inspeccionable.');
  console.log('Conectando a:', pagina.title, '|', pagina.url);

  const ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise(r => ws.once('open', r));

  let siguienteId = 1;
  const pendientes = new Map();
  const oyentes = new Map();

  ws.on('message', (bruto) => {
    const mensaje = JSON.parse(bruto);
    if (mensaje.id && pendientes.has(mensaje.id)) {
      const { resolver, rechazar } = pendientes.get(mensaje.id);
      pendientes.delete(mensaje.id);
      mensaje.error ? rechazar(new Error(mensaje.error.message)) : resolver(mensaje.result);
    } else if (mensaje.method) {
      (oyentes.get(mensaje.method) ?? []).forEach(fn => fn(mensaje.params));
    }
  });

  return {
    enviar(metodo, parametros = {}) {
      const id = siguienteId++;
      return new Promise((resolver, rechazar) => {
        pendientes.set(id, { resolver, rechazar });
        ws.send(JSON.stringify({ id, method: metodo, params: parametros }));
      });
    },
    al(evento, fn) {
      if (!oyentes.has(evento)) oyentes.set(evento, []);
      oyentes.get(evento).push(fn);
    },
    cerrar() { ws.close(); }
  };
}

// Uso: navegar, esperar y evaluar codigo en la pagina
const cliente = await conectar();

await cliente.enviar('Page.enable');
await cliente.enviar('Runtime.enable');
await cliente.enviar('Network.enable');

cliente.al('Network.responseReceived', ({ response }) => {
  console.log(response.status, response.url.slice(0, 80));
});

await cliente.enviar('Page.navigate', { url: 'https://example.com' });
await new Promise(r => cliente.al('Page.loadEventFired', r));

const { result } = await cliente.enviar('Runtime.evaluate', {
  expression: 'document.title + " | " + document.querySelectorAll("*").length + " elementos"',
  returnByValue: true
});
console.log('Resultado de la evaluacion:', result.value);

cliente.cerrar();
