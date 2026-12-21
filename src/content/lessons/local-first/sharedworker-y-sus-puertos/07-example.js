// Despedida explicita desde la pagina, que llegara casi siempre
addEventListener('pagehide', () => {
  compartido.port.postMessage({ tipo: 'adios' });
});

// Y latido en el worker, porque casi siempre no es siempre
const vistos = new Map();                        // puerto -> instante

setInterval(() => {
  const limite = Date.now() - 15000;
  for (const [p, t] of vistos) {
    if (t < limite) { clientes.delete(p); vistos.delete(p); }
  }
  difundir({ tipo: 'ping' });
}, 5000);
