// En la pagina.
async function versionDelWorker(limiteMs = 1000) {
  const sw = navigator.serviceWorker.controller;
  if (!sw) return 'sin-worker';
  return new Promise((resolver) => {
    const reloj = setTimeout(() => resolver('sin-respuesta'), limiteMs);
    const canal = new MessageChannel();
    canal.port1.onmessage = (e) => {
      clearTimeout(reloj);
      resolver(e.data?.version ?? 'desconocida');
    };
    sw.postMessage({ tipo: 'VERSION' }, [canal.port2]);
  });
}
