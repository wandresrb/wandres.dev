const miId = crypto.randomUUID();
let epoca = 0;

async function competirPorElLiderazgo() {
  await navigator.locks.request('datos-lider', { mode: 'exclusive' }, async () => {
    epoca = await incrementarEpocaPersistida();   // contador monotono en disco
    await abrirBaseEnMiWorkerConEspera();         // OPFS puede tardar en soltarse
    await guardarLiderEnDisco({ id: miId, epoca });
    anunciar({ tipo: 'lider', id: miId, epoca });
    await new Promise(() => {});                  // retener mientras viva
  });
}
