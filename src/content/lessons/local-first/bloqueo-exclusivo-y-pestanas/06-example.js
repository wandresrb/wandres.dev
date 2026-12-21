// Liberar lo antes posible, sabiendo que no siempre llegara
addEventListener('pagehide', () => {
  worker.postMessage({ tipo: 'cerrar' }); // el worker hace close
});

// Y en el worker, ser tolerante al arrancar
async function abrirConEspera(fichero, intentos = 5) {
  for (let i = 0; i < intentos; i++) {
    try {
      return await fichero.createSyncAccessHandle();
    } catch (e) {
      if (e.name !== 'NoModificationAllowedError') throw e;
      await new Promise((r) => setTimeout(r, 100 * 2 ** i));
    }
  }
  throw new Error('OTRA_PESTANA_TIENE_LA_BASE');
}
