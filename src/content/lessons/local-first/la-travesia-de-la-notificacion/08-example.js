let versionVista = 0;
let sucio = false;

canal.onmessage = ({ data }) => {
  if (data.version <= versionVista) return;            // idempotencia por version
  if (document.visibilityState !== 'visible') {        // oculta: solo anotar
    sucio = true;
    return;
  }
  aplicar(data);
};

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && sucio) {
    refrescarTodo();                                   // barrido de reincorporacion
    sucio = false;
  }
});
