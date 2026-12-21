const canal = new BroadcastChannel('datos-v1');
const miId = crypto.randomUUID();
let epoca = 0;

competirPorElLiderazgo(async () => {
  const worker = new Worker('/db.worker.js', { type: 'module' });
  await esperarListo(worker);          // el worker ya abrio el manejador de OPFS
  epoca = Date.now();

  const atender = async (ev) => {
    const m = ev.data;
    if (m.tipo === 'consulta') {
      const filas = await consultarEnWorker(worker, m.sql, m.params);
      canal.postMessage({ tipo: 'respuesta', para: m.de, id: m.id, filas, epoca });
    }
  };
  canal.addEventListener('message', atender);
  canal.postMessage({ tipo: 'lider', id: miId, epoca });   // ahora si

  return () => {
    canal.removeEventListener('message', atender);
    worker.terminate();                // cierra el manejador y libera el fichero
  };
});
