const canal = new BroadcastChannel('app-coordinacion');
const miId = crypto.randomUUID();

competirPorElLiderazgo(async () => {
  const epoca = Date.now();              // marca de este mandato
  canal.postMessage({ tipo: 'lider', id: miId, epoca });

  const alMensaje = (ev) => {
    if (ev.data.tipo === 'quien-manda') {
      canal.postMessage({ tipo: 'lider', id: miId, epoca });
    }
  };
  canal.addEventListener('message', alMensaje);

  return () => canal.removeEventListener('message', alMensaje);
});

// Cualquier pestana que arranque y aun no tenga el mando
canal.postMessage({ tipo: 'quien-manda' });
