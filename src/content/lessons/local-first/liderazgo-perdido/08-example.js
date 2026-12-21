async function arrancarComoLider() {
  const worker = await abrirBaseEnWorker();
  await recuperarTransaccionIncompleta(worker);   // el motor deshace lo que quedo a medias
  miEpoca = Date.now();
  canal.postMessage({ tipo: 'lider', id: miId, epoca: miEpoca });
  return () => worker.terminate();
}

// Cada seguidor, al ver un lider nuevo, decide que hacer con lo pendiente
canal.addEventListener('message', ({ data }) => {
  if (data.tipo !== 'lider') return;
  for (const [id, p] of pendientes) {
    if (p.idempotente) reenviar(id, data.epoca);
    else { pendientes.delete(id); p.reject(new Error('RELEVO_DE_LIDER')); }
  }
});
