let vaciador = (vaciar) => vaciar();                  // sincrono, por defecto

function usarVaciadoAsincrono() {
  let programado = false;
  vaciador = (vaciar) => {
    if (programado) return;
    programado = true;
    queueMicrotask(() => { programado = false; vaciar(); });
  };
}
